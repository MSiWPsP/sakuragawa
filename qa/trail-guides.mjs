import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({
    viewport: { width: 896, height: 414 },
    isMobile: true,
    hasTouch: true,
  })
  p.setDefaultNavigationTimeout(60000)
  const errors = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await p.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype
    const { lineTo, stroke } = proto
    const points = new WeakMap()
    window.clockHand = null
    proto.lineTo = function (x, y) {
      if (this.canvas.width === 128 && this.canvas.height === 128) points.set(this, [x, y])
      return lineTo.call(this, x, y)
    }
    proto.stroke = function (...args) {
      if (this.strokeStyle === '#a2483d' && points.has(this)) window.clockHand = points.get(this)
      return stroke.apply(this, args)
    }
  })
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await p.waitForFunction(() => typeof render_game_to_text === 'function')
  const step = (ms = 0) =>
    p.evaluate((ms) => {
      advanceTime(ms)
      return JSON.parse(render_game_to_text())
    }, ms)
  const tap = async (sel) => {
    await p.locator(sel).tap({ timeout: 15000 })
    return step(40)
  }
  const key = async (k) => {
    await p.keyboard.press(k)
    return step(30)
  }
  const move = async (k, t) => {
    await p.keyboard.down(k)
    await step(t)
    await p.keyboard.up(k)
    return step(180)
  }
  const map = () => key('m')
  await step()
  await key('b')
  await tap('[data-do=pace-0]')
  await tap('[data-do=sky-rain]')
  await tap('[data-do=hour-720]')
  await tap('#climate .close')
  const hand = await p.evaluate(() => window.clockHand)
  assert.ok(hand && Math.hypot(hand[0] - 64, hand[1] - 24) < 0.1)
  await map()
  await tap('#map [data-do=trail-guide]')
  assert.match(await p.locator('#outing h1').innerText(), /樱川町/)
  assert.equal(await p.locator('#outing time').innerText(), '12:00')
  assert.match(await p.locator('.trailWeather').innerText(), /小雨.*河岸小亭/)
  assert.equal(await p.locator('#outing ol li').count(), 3)
  await tap('#outing [data-do=map]')
  assert.ok(await p.locator('#excursion').isVisible())
  for (const [line, name] of [
    [3, '七里海岸'],
    [4, '稻穗原'],
  ]) {
    await tap('#excursion')
    let s = await tap('[data-do=express' + line + ']')
    for (let i = 0; i < 10 && !s.express; i++) s = await step(3000)
    assert.equal(s.express?.line, line)
    await map()
    const arrival = await tap('[data-do=fast-arrive]')
    assert.equal(arrival.region, line)
    await map()
    await tap('#outing [data-do=trail-guide]')
    assert.match(await p.locator('#outing h1').innerText(), new RegExp(name))
    assert.equal(await p.locator('#outing time').innerText(), '12:00')
    assert.match(await p.locator('.trailWeather').innerText(), line === 3 ? /小雨.*旧船具屋/ : /小雨.*精米所/)
    assert.equal(await p.locator('#outing ol li').count(), 3)
    await tap('#outing [data-do=map]')
    await tap('#outing .close')
    await move('ArrowRight', 288)
    await move('d', line === 3 ? 1450 : 1200)
    const board = await move('s', line === 3 ? 1550 : 1900)
    assert.equal(board.near, 'trail-guide', JSON.stringify(board.local))
    await tap('#action')
    assert.match(await p.locator('#outing h1').innerText(), new RegExp(name))
    await tap('#outing [data-do=map]')
    await tap('[data-do=platform]')
    assert.equal((await step()).near, 'return')
    await map()
    await tap('#outing [data-do=home]')
    await map()
  }
  assert.deepEqual(errors, [])
  console.log('Station trail guide, map shortcuts, and both terminal boards passed')
} finally {
  await browser.close()
}
