import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({
    viewport: { width: 896, height: 414 },
    hasTouch: true,
    isMobile: true,
    offline: true,
  })
  p.setDefaultNavigationTimeout(60000)
  const errors = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  const step = (t) =>
    p.evaluate((t) => {
      advanceTime(t)
      return JSON.parse(render_game_to_text())
    }, t || 0)
  const tap = async (s) => {
    await p.locator(s).tap({ timeout: 12000 })
    return step(40)
  }
  const press = async (k) => {
    await p.keyboard.press(k)
    return step(30)
  }
  const move = async (k, t) => {
    await p.keyboard.down(k)
    await step(t)
    await p.keyboard.up(k)
    return step(170)
  }
  async function go(axis, goal) {
    let s = await step(),
      i = axis === 'x' ? 0 : 2
    for (let j = 0; j < 4 && Math.abs(goal - s.player[i]) > 0.16; j++) {
      const d = goal - s.player[i]
      s = await move(axis === 'x' ? (d > 0 ? 'd' : 'a') : d > 0 ? 's' : 'w', Math.abs(d) * 305)
    }
    assert.ok(Math.abs(goal - s.player[i]) < 0.5, `${axis} ${goal}, got ${s.player}`)
    return s
  }
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await p.waitForFunction(() => typeof render_game_to_text === 'function')
  await step()
  await press('m')
  await tap('#visitTab')
  await tap('#index [data-to="15"]')
  const align = await move('ArrowLeft', 870)
  assert.ok(Math.abs(align.yaw) < 0.03)
  await go('z', 44.9)
  await go('x', 21.2)
  const top = await go('z', 56.95)
  assert.ok(top.player[1] > 2.8)
  await go('x', 25.2)
  const first = await go('z', 58.2)
  assert.equal(first.hill.played, 1)
  await go('x', 28.3)
  await go('z', 61.0)
  const done = await go('x', 25.2)
  assert.equal(done.shopping.hillTune, true)
  const bench = await go('x', 19.79)
  assert.equal(bench.near, 'hill-seat')
  assert.equal((await tap('#action')).mode, 'sit')
  assert.equal((await press('e')).mode, 'walk')
  await go('x', 33.1)
  await go('z', 44.9)
  assert.equal((await step()).hill, undefined)
  await p.reload()
  await p.waitForFunction(() => typeof render_game_to_text === 'function')
  assert.equal((await step()).shopping.hillTune, true)
  assert.deepEqual(errors, [])
  console.log('Two flower-slope ramps, musical tiles, terrace seat and save passed')
} finally {
  await browser.close()
}
