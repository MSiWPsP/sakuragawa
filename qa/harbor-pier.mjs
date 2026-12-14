import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const out = process.argv[2]
if (out) mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({
    viewport: { width: 896, height: 414 },
    isMobile: true,
    hasTouch: true,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const step = (ms) =>
    page.evaluate((ms) => {
      advanceTime(ms)
      return JSON.parse(render_game_to_text())
    }, ms || 0)
  const key = async (k) => {
    await page.keyboard.press(k)
    return step(20)
  }
  const tap = async (sel) => {
    await page.locator(sel).tap({ timeout: 10000 })
    return step(50)
  }
  const move = async (k, t) => {
    await page.keyboard.down(k)
    await step(t)
    await page.keyboard.up(k)
    return step(160)
  }
  const expectNear = async (name) => {
    const state = await step()
    assert.equal(state.terminalVenue, name, JSON.stringify(state.local))
    assert.equal(state.near, 'town-venue')
  }
  const shot = async (name) => {
    if (out) await page.screenshot({ path: resolve(out, name + '.jpg'), quality: 84 })
  }
  async function toTown() {
    await key('m')
    await tap('#excursion')
    let s = await tap('[data-do=express3]')
    for (let i = 0; i < 10 && !s.express; i++) s = await step(3000)
    assert.equal(s.express?.line, 3)
    await tap('#locator')
    return tap('[data-do=fast-arrive]')
  }
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.waitForFunction(() => typeof render_game_to_text === 'function')
  await step()
  const arrival = await toTown()
  assert.equal(arrival.region, 3)
  assert.equal(arrival.shopping.rides, 1)
  await tap('#locator')
  assert.ok(await page.getByText('旧船具屋', { exact: true }).isVisible())
  await tap('#outing .close')
  await move('ArrowRight', 288)
  // East station street, then cross the north lane on foot.
  await move('d', 1550)
  await move('w', 6970)
  const gear = await move('d', 2180)
  console.log('gear', gear.local, gear.terminalVenue)
  await expectNear('旧船具屋')
  assert.equal((await step()).climate.shelter, '旧船具屋')
  await key('b')
  await tap('[data-do=sky-rain]')
  await key('b')
  await step(1800)
  assert.equal((await step()).climate.shelter, '旧船具屋')
  await shot('gear-interior')
  await tap('#action')
  assert.equal((await step()).mode, 'town-venue')
  await tap('[data-do=town-tide]')
  assert.match(await page.locator('.terminal-note').innerText(), /潮|船头绳/)
  await tap('[data-do=town-bell]')
  assert.match(await page.locator('.terminal-note').innerText(), /第二声/)
  await tap('#outing .close')
  await move('a', 2170)
  await move('s', 1510)
  const west = await move('a', 8200)
  console.log('north crossing', west.local)
  assert.ok(west.local[0] < -10)
  // Leave the old crossing on the new branch, walk the whole deck, and test
  // both side and end rails.
  const steer = async (axis, target) => {
    let cur = await step()
    for (let i = 0; i < 9; i++) {
      const gap = target - cur.local[axis]
      if (Math.abs(gap) < 0.24) return cur
      const direction = axis ? (gap > 0 ? 's' : 'w') : (gap > 0 ? 'd' : 'a')
      cur = await move(direction, Math.max(105, Math.abs(gap) * 285))
    }
    throw Error('Did not reach ' + target + ': ' + JSON.stringify(cur.local))
  }
  await tap('#locator')
  assert.ok(await page.getByText('旧栈桥', { exact: true }).isVisible())
  await tap('#outing .close')
  await steer(1, -29.4)
  await steer(0, -41.4)
  let pier = await step()
  assert.equal(pier.near, 'look')
  assert.ok(Math.abs(pier.player[1] - 1.015) < 0.12, JSON.stringify(pier.player))
  assert.equal(pier.climate.shelter, '')
  await tap('#action')
  pier = await step()
  assert.ok(Math.abs(pier.yaw - 2.04) < 0.03)
  await shot('red-sail-rain')
  // Restore the heading for axis-aligned walking, then push against both rails.
  await key('p')
  assert.ok(Math.abs((await move('ArrowRight', 1130)).yaw) < 0.04)
  await move('s', 1400)
  assert.ok(Math.abs((await step()).local[1] + 29.4) < 0.98)
  await move('a', 1400)
  assert.ok((await step()).local[0] > -43.16)
  await steer(1, -29.4)
  await steer(0, -13)
  await steer(1, -16)
  const coast = await move('s', 9580)
  console.log('coast promenade', coast.local)
  assert.ok(coast.local[1] > 12 && coast.local[1] < 19)
  await shot('seawall')
  const east = await move('d', 8200)
  assert.ok(east.local[0] > 11)
  await move('w', 3310)
  const office = await move('d', 2170)
  console.log('coop', office.local, office.terminalVenue)
  await expectNear('渔协值班所')
  await tap('#action')
  await tap('[data-do=town-board]')
  assert.match(await page.locator('.terminal-note').innerText(), /红帆/)
  await tap('#outing .close')
  await move('a', 3390)
  assert.equal((await step()).near, 'return')
  await tap('#action')
  assert.ok((await step()).express?.back)
  await tap('#locator')
  const home = await tap('[data-do=fast-arrive]')
  assert.equal(home.region, 0)
  assert.equal(home.shopping.ticket.to, 1)
  assert.equal(home.shopping.rides, 2)
  await key('m')
  await tap('#excursion')
  let next = await tap('[data-do=express3]')
  for (let i = 0; i < 10 && !next.express; i++) next = await step(3000)
  assert.ok(next.express)
  await tap('[data-do=help]')
  const reset = await tap('#help [data-do=home]')
  assert.equal(reset.region, 0)
  assert.equal(reset.shopping.rides, 2)
  assert.equal(reset.shopping.ticket.to, 1)
  assert.deepEqual(errors, [])
  console.log('S04 harbor loop, interiors, return and cancel passed')
} finally {
  await browser.close()
}
