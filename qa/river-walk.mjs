import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({
    viewport: { width: 896, height: 414 },
    isMobile: true,
    hasTouch: true,
  })
  page.setDefaultNavigationTimeout(60000)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.waitForFunction(() => typeof render_game_to_text === 'function')
  const step = (ms = 0) =>
    page.evaluate((ms) => {
      advanceTime(ms)
      return JSON.parse(render_game_to_text())
    }, ms)
  const tap = async (sel) => {
    await page.locator(sel).tap({ timeout: 15000 })
    return step(50)
  }
  const key = async (k) => {
    await page.keyboard.press(k)
    return step(30)
  }
  const move = async (k, t) => {
    await page.keyboard.down(k)
    await step(t)
    await page.keyboard.up(k)
    return step(175)
  }
  const go = async (axis, goal) => {
    let s = await step(),
      i = axis === 'x' ? 0 : 2
    for (let j = 0; j < 4 && Math.abs(goal - s.player[i]) > 0.18; j++) {
      const d = goal - s.player[i]
      s = await move(axis === 'x' ? (d > 0 ? 'd' : 'a') : d > 0 ? 's' : 'w', Math.abs(d) * 305)
    }
    assert.ok(Math.abs(goal - s.player[i]) < 0.47, JSON.stringify(s.player))
    return s
  }
  await step()
  await key('m')
  await tap('#townTab')
  await tap('#index [data-to="3"]')
  const west = await move('w', 3930)
  assert.ok(west.player[0] < -32.5 && west.player[0] > -34.7)
  await move('ArrowRight', 870)
  const hut = await go('z', -5.8)
  assert.equal(hut.near, 'river-rest', JSON.stringify(hut.player))
  await key('b')
  await tap('[data-do=sky-rain]')
  await key('b')
  await key('u')
  await step(1600)
  assert.equal((await step()).climate.shelter, '河岸小亭')
  assert.equal((await step()).climate.umbrella, false)
  const seat = await tap('#action')
  assert.equal(seat.mode, 'sit')
  assert.match(seat.message, /檐下/)
  await key('e')
  const view = await step()
  assert.equal(view.mode, 'walk')
  // Heading returns to north after standing, and rain remains active.
  await go('z', -16.51)
  const east = await go('x', -19.35)
  assert.ok(east.player[0] > -22)
  await go('z', -36.65)
  assert.equal((await step()).area, '海岸通')
  assert.deepEqual(errors, [])
  console.log('Hanamigawa bridge, rainy pavilion, north bridge and walk to the seawall passed')
} finally {
  await browser.close()
}
