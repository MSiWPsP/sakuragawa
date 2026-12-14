// npm run build && npx playwright install chromium
// node qa/scenic-views.mjs 3 /tmp/s04 ; node qa/scenic-views.mjs 4 /tmp/s05
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const line = Number(process.argv[2])
assert.ok(line === 3 || line === 4, 'Pass 3 (S04) or 4 (S05)')
const dir = resolve(process.argv[3] || 'qa/scenic-views')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 540 }, offline: true })
  const errors = []
  page.on('pageerror', (err) => errors.push(String(err)))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  const step = (ms = 0) =>
    page.evaluate((ms) => {
      advanceTime(ms)
      return JSON.parse(render_game_to_text())
    }, ms)
  const button = async (selector) => {
    await page.locator(selector).click({ timeout: 10000 })
    return step(80)
  }

  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.waitForFunction(() => typeof render_game_to_text === 'function')
  await step()
  await page.keyboard.press('m')
  await step()
  await button('#excursion')
  let view = await button('[data-do="express' + line + '"]')
  for (let i = 0; i < 10 && !view.express; i++) view = await step(3000)
  assert.equal(view.express?.line, line)

  await page.keyboard.press('b')
  await step()
  await button('[data-do="sky-sun"]')
  await button('[data-do="hour-' + (line === 3 ? 1070 : 720) + '"]')
  await button('[data-do="pace-0"]')
  await page.keyboard.press('b')
  await step()
  await page.keyboard.press('e')
  view = await step()

  const spots =
    line === 3
      ? [
          [412, '出海口', 'coast-reveal'],
          [605, '潮见大桥', 'bay'],
          [803, '白灯塔', 'lighthouse'],
        ]
      : [
          [110, '青叶村', 'aoba-village'],
          [266, '镜田', 'paddies'],
          [570, '红川铁桥', 'river'],
          [700, '风车之丘', 'windmill'],
        ]
  for (const [distance, landmark, label] of spots) {
    const { elapsed, duration, wait } = view.express
    view = await step(Math.max(0, (wait + 6.5 + (distance * (duration - 13)) / 1080 - elapsed) * 1000))
    assert.equal(view.express?.landmark, landmark)
    assert.ok(Math.abs(view.express.d - distance) < 8)
    assert.ok(view.render.calls > 0)
    await page.screenshot({ path: resolve(dir, label + '.jpg'), quality: 87, timeout: 30000 })
  }

  const arrival = await step(53000)
  assert.equal(arrival.region, line)
  assert.equal(arrival.shopping.ticket?.to, line)
  assert.deepEqual(errors, [])
  console.log('Scenic views and arrival passed for S0' + (line + 1))
} finally {
  await browser.close()
}
