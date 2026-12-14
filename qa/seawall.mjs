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
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await p.waitForFunction(() => typeof render_game_to_text === 'function')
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
  await step()
  await press('m')
  await tap('#townTab')
  await tap('#index [data-to="5"]')
  const align = await move('ArrowLeft', 174)
  assert.ok(Math.abs(align.yaw) < 0.03)
  await move('a', 1460)
  const atBoard = await move('w', 360)
  assert.equal(atBoard.near, 'seawall', JSON.stringify(atBoard.player))
  const seen = await tap('#action')
  assert.equal(seen.seawall, true)
  assert.ok(Math.hypot(seen.player[0] - atBoard.player[0], seen.player[2] - atBoard.player[2]) < 0.035)
  assert.match(await p.locator('#seawallPrint').innerText(), /汐风旧书店藏画/)
  assert.equal(seen.shopping.yen, 2000)
  assert.equal((await tap('#action')).seawall, false)
  assert.equal(await p.locator('#seawallPrint').count(), 0)
  await tap('#action')
  // Use an explicit exit vector relative to the changed camera, then the old
  // station-map shortcut must also dismiss the overlay.
  const exit = await move('d', 1100)
  assert.equal(exit.seawall, false)
  assert.deepEqual(errors, [])
  console.log('Seawall print opens in place, closes by action or movement, and preserves the pocket')
} finally {
  await browser.close()
}
