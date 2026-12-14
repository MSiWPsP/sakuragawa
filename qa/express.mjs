import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const dir = 'qa/' + (process.argv[2] || 'rail-test')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1152, height: 720 }, offline: true })
const errors = [],
  log = {}
page.on('pageerror', (e) => errors.push(e.stack))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const step = (ms) =>
  page.evaluate((t) => {
    advanceTime(t)
    return JSON.parse(render_game_to_text())
  }, ms)
const key = (k) => page.keyboard.press(k)
const move = async (k, t) => {
  await page.keyboard.down(k)
  await step(t)
  await page.keyboard.up(k)
  return step(250)
}

const shot = async (name, ms = 0) => {
  const s = await step(ms)
  console.log(name, s.mode, s.player, s.express?.landmark, s.region, s.render.calls)
  log[name] = s
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  return s
}
const click = async (id) => {
  await step(0)
  await page.click(id, { timeout: 4000 })
  return step(80)
}
try {
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await step(0)
  await page.waitForTimeout(800)
  for (let line of [3, 4]) {
    await key('m')
    await step(0)
    await click('#excursion')
    if (line === 3) await shot('ticket')
    let boarding = await click('[data-do="express' + line + '"]')
    for (let n = 0; n < 35 && boarding.tram.waiting >= 0; n++) boarding = await step(900)
    assert.equal(boarding.express?.line, line)
    await shot('cabin' + line, 900)
    if (line === 4) {
      await key('b')
      await click('[data-do="sky-sun"]')
      await click('[data-do="hour-720"]')
      await click('[data-do="pace-0"]')
      await key('b')
    }
    let elapsed = 0.9
    const travel = async (t, label) => {
      const s = await shot(label, (t - elapsed) * 1000)
      elapsed = t
      return s
    }
    await travel(17, 'village' + line)
    if (line === 3) {
      await travel(33, 'tunnel')
      await travel(41, 'out')
      await travel(43, 'openSea')
      await key('e')
      await key('e')
      await key('e')
      await key('e')
      await travel(52, 'span')
      await key('e')
      await travel(56, 'right')
      await key('e')
      await key('e')
      await travel(62, 'sea')
      await travel(79, 'light')
      await travel(92, 'shore')
    } else {
      await travel(32, 'rice')
      await travel(36, 'bicycle')
      await travel(48, 'flowers')
      await travel(61, 'bridge')
      await travel(78, 'mills')
      await travel(89, 'school')
      await travel(95, 'torii')
    }
    await travel(line === 3 ? 106 : 114, 'arrive' + line)
    const arrived = await travel(121, 'stop' + line)
    assert.equal(arrived.region, line)
    assert.equal(arrived.shopping.ticket.to, line)
    await key('m')
    await shot('map' + line)
    await key('m')
    await page.keyboard.down('ArrowRight')
    await step(288)
    await page.keyboard.up('ArrowRight')
    await move('s', 4150)
    await move('a', line === 3 ? 11100 : 7950)
    const field = await shot('cross' + line)
    assert(field.player[0] < -15)
    await page.keyboard.down('ArrowLeft')
    await step(870)
    await page.keyboard.up('ArrowLeft')
    await shot('destination' + line)
    await key('m')
    await click('[data-do="platform"]')
    await move('s', 2500)
    await move('d', 1600)
    await shot('walk' + line)
    await key('m')
    await click('[data-do="platform"]')
    await key('e')
    await step(5500)
    await key('q')
    await key('t')
    const mid = await shot('return' + line, 49000)
    assert.equal(mid.mode, 'ride')
    await key('q')
    await key('y')
    await shot('rain' + line, 17400)
    const home = await shot('home' + line, 62000)
    assert.equal(home.region, 0)
    assert.equal(home.shopping.ticket.to, 1)
    assert.equal(home.mode, 'walk')
    await key('t')
    await key('t')
    await key('y')
    await key('y')
    await key('y')
  }
  await page.reload()
  assert.equal((await step(0)).shopping.rides, 4)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(850)
  await key('m')
  await shot('phoneMap')
  await click('#excursion')
  await shot('phoneRail')
  await click('[data-do="express3"]')
  await shot('phoneSea', 61000)
  await key('m')
  await shot('phoneRoute')
  assert.equal((await click('[data-do="fast-arrive"]')).region, 3)
  assert.deepEqual(errors, [])
} finally {
  writeFileSync(dir + '/state.json', JSON.stringify({ errors, log }, null, 2))
  if (errors.length) console.log(errors.join().slice(0, 1100))
  await browser.close()
}
