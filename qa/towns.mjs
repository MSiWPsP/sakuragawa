// npm run build; node qa/towns.mjs 3; node qa/towns.mjs 4
// The optional second argument is another compiled index.html. After selecting a trip,
// no warps or quick-arrival buttons: both journeys and the loop use game time.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const line = Number(process.argv[2] || 3)
assert.ok([3, 4].includes(line), 'Pass 3 (S04) or 4 (S05)')
const coast = line === 3
const venues = coast ? ['旧船具屋', '渔协值班所'] : ['穗风精米所', '稻穗广播室', '夕穗集会所']
const choices = coast
  ? [
      ['bell', 'tide'],
      ['album', 'board'],
    ]
  : [
      ['mill', 'rice'],
      ['field', 'school'],
      ['onigiri', 'windbell'],
    ]
const sights = coast ? ['灯塔脚下', '白沙滩', '海边道口'] : ['花田小径', '稻荷鸟居', '风车丘']
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    offline: true,
  })
  page.setDefaultTimeout(30000)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  let s
  async function step(ms = 0) {
    s = await page.evaluate((ms) => {
      advanceTime(ms)
      return JSON.parse(render_game_to_text())
    }, ms)
  }
  async function tap(selector) {
    await page.locator(selector).tap()
    await step(60)
  }
  async function start() {
    await page.waitForFunction(() => typeof render_game_to_text === 'function')
    await step()
  }
  async function arrive(from, to, rides) {
    const { wait, duration, elapsed } = s.express
    await step((wait + duration - elapsed + 0.4) * 1000)
    assert.equal(s.mode, 'walk')
    assert.equal(s.region, to === 1 ? 0 : to)
    assert.equal(s.shopping.rides, rides)
    assert.equal(s.shopping.ticket.from, from)
    assert.equal(s.shopping.ticket.to, to)
    assert.ok(s.shopping.visited & (1 << to))
    assert.ok(!s.terminalVenue && !s.express)
  }

  // Rotate with a swipe, then hold the real touch stick at its outer edge.
  // advanceTime only advances the clock. Every waypoint must be reached through
  // the same movement, collision and prompt code used by a player.
  const cdp = await page.context().newCDPSession(page)
  const touch = (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }],
    })
  async function walk(x, z, barrier = false) {
    assert.equal(s.mode, 'walk')
    const [px, pz] = s.local
    const dx = x - px,
      dz = z - pz
    const angle = s.yaw - Math.atan2(-dx, -dz)
    const swipe = Math.atan2(Math.sin(angle), Math.cos(angle)) / 0.0054
    if (Math.abs(swipe) > 1) {
      await touch('touchStart', 422 - swipe / 2, 185)
      await touch('touchMove', 422 + swipe / 2, 185)
      await touch('touchEnd')
    }
    const stick = await page.locator('#stick').boundingBox()
    assert.ok(stick, 'Walking controls disappeared')
    await touch('touchStart', stick.x + stick.width / 2, stick.y + stick.height * 0.1)
    try {
      // Full throw is 5.77 m/s, with ~51 ms of acceleration from rest.
      await step((Math.hypot(dx, dz) / 5.77) * 1000 + 51)
    } finally {
      await touch('touchEnd')
    }
    assert.equal(s.region, line)
    const [ax, az] = s.local
    const where = 'from ' + [px, pz] + ' toward ' + [x, z] + ', got ' + s.local
    if (barrier) assert.ok(ax >= 7.65 && ax < 8 && Math.abs(az - z) < 0.3, where)
    else assert.ok(Math.hypot(x - ax, z - az) < 0.45, where)
  }
  async function visit(index, x, z) {
    assert.ok(s.climate.rain > 0.2 && s.climate.umbrella, 'Expected umbrella on open approach')
    const back = s.local
    const name = venues[index]
    await walk(x, z)
    assert.equal(s.terminalVenue, name)
    assert.equal(s.climate.shelter, name)
    assert.equal(s.climate.umbrella, false)
    assert.equal(s.near, 'town-venue')
    await tap('#action')
    assert.equal(s.mode, 'town-venue')
    assert.equal(await page.locator('#outing h1').innerText(), name)
    const actions = await page
      .locator('#outing [data-do^="town-"]')
      .evaluateAll((nodes) => nodes.map((n) => n.dataset.do))
    assert.deepEqual(
      [...actions].sort(),
      choices[index].map((id) => 'town-' + id),
      name,
    )
    const notes = new Set()
    for (const action of actions) {
      await tap('#outing [data-do="' + action + '"]')
      assert.equal(s.mode, 'town-venue')
      const result = (await page.locator('#outing .terminal-note').innerText()).trim()
      assert.ok(result && !notes.has(result), name + ': no distinct response for ' + action)
      if (action === 'town-tide') assert.match(result, /雨/)
      if (action === 'town-field') assert.match(result, /湿/)
      if (action === 'town-onigiri') assert.match(result, /新米/)
      notes.add(result)
    }
    await tap('#outing .close')
    assert.equal(s.near, 'town-venue')
    await walk(...back)
    assert.ok(!s.terminalVenue && s.near !== 'town-venue', name + ': stuck inside')
    assert.ok(s.climate.umbrella, name + ': umbrella did not reopen')
    console.log(name, actions, 'exit', s.local)
  }
  async function view(index, x, z) {
    await walk(x, z)
    assert.equal(s.near, 'look', sights[index])
    assert.ok((await page.locator('#action').innerText()).includes(sights[index]))
    const before = s.local
    await tap('#action')
    assert.equal(s.mode, 'photo')
    assert.ok(await page.locator('#shoot').isVisible())
    assert.ok(s.render.calls > 0)
    await tap('[data-do="closePhoto"]')
    assert.deepEqual(s.local, before)
    assert.equal(s.mode, 'walk')
    console.log(sights[index], s.local)
  }

  await page.goto(pathToFileURL(resolve(process.argv[3] || 'dist/index.html')).href)
  await start()
  await tap('#locator')
  await tap('#excursion')
  await tap('[data-do="express' + line + '"]')
  for (let i = 0; i < 10 && !s.express; i++) await step(3000)
  assert.equal(s.express?.line, line)
  const { wait, duration, elapsed } = s.express
  const bridge = coast ? 605 : 570
  await step((wait + 6.5 + (bridge * (duration - 13)) / 1080 - elapsed) * 1000)
  assert.equal(s.express.landmark, coast ? '潮见大桥' : '红川铁桥')
  assert.ok(s.render.calls > 0)
  const hud = await page.evaluate(() => {
    const btn = document.querySelector('#locator')
    const m = btn.getBoundingClientRect()
    const trip = document.querySelector('#trip').getBoundingClientRect()
    return (
      trip.height > 0 &&
      m.top - trip.bottom >= 7 &&
      m.height >= 44 &&
      btn.contains(document.elementFromPoint(m.x + m.width / 2, m.y + m.height / 2))
    )
  })
  assert.ok(hud, 'Overlapping or inaccessible landscape HUD')
  await arrive(1, line, 1)
  assert.equal(s.near, 'return')
  await tap('#locator')
  const map = page.locator('#outing .regionMap')
  assert.ok(await map.isVisible())
  assert.equal(await map.locator('#awayFriends').count(), 1)
  const labels = await map.locator('text').allTextContents()
  if (!coast) assert.ok(labels.includes('田边候亭'))
  for (const label of [...venues, ...sights])
    assert.ok(labels.includes(label), label + ' missing on map')
  await tap('#outing .close')
  await tap('#clock')
  await tap('[data-do=rainWalk]')
  assert.equal(s.climate.shelter, '站台')
  assert.equal(s.climate.umbrella, false)
  await walk(6, 2.2, true) // Do not let the player cross between the two crossings.
  await walk(9.14, 2.2)
  if (coast) {
    await walk(14, 2.2)
    await walk(14, -21)
    await visit(0, 21, -21)
    await walk(14, -16)
    await walk(-13, -16)
    await walk(-24, -16)
    await view(0, -24, -12)
    await walk(-13, -12)
    await walk(-13, 16)
    await view(1, -34, 16)
    await view(2, 1, 16)
    await walk(14, 16)
    await walk(14, 5)
    await visit(1, 21, 5)
    await walk(14, 2.2)
  } else {
    await walk(9.14, -16)
    await walk(21, -16)
    await visit(0, 21, -23)
    await walk(-17, -16)
    await view(0, -21, -18)
    await walk(-17, -16)
    await walk(-17, -6)
    await visit(1, -10, -6)
    await walk(-17, 16)
    await view(1, -17, 24)
    await walk(-32, 24)
    await walk(-33.6, 25.97)
    assert.equal(s.near, 'field-rest')
    assert.equal(s.climate.shelter, '田边候亭')
    assert.equal(s.climate.umbrella, false)
    const standing = s.local
    await tap('#action')
    assert.equal(s.mode, 'sit')
    assert.equal(s.climate.shelter, '田边候亭')
    assert.ok(Math.abs(s.player[1] - 1.236) < 0.14)
    if (process.env.FIELD_SHOT) await page.screenshot({ path: process.env.FIELD_SHOT })
    await tap('#action')
    assert.equal(s.mode, 'walk')
    assert.deepEqual(s.local, standing)
    await walk(-32, 24)
    assert.equal(s.climate.umbrella, true)
    await walk(-17, 24)
    await walk(-17, 16)
    await walk(-9, 16)
    await visit(2, -9, 24)
    await walk(14, 16)
    await view(2, 14, 12)
    await walk(9.14, 12)
  }
  await walk(9.14, 2.2)
  assert.equal(s.near, 'return')
  assert.equal(s.shopping.rides, 1)
  await tap('#action')
  assert.ok(s.express?.back)
  await arrive(line, 1, 2)
  const { ticket, visited } = s.shopping
  assert.ok(visited & (1 << line))
  await page.reload()
  await start()
  assert.equal(s.shopping.rides, 2)
  assert.deepEqual(s.shopping.ticket, ticket)
  assert.equal(s.shopping.visited, visited)
  assert.deepEqual(errors, [])
  console.log('Touch walk, venues, sights and full round trip passed for S0' + (line + 1))
} finally {
  await browser.close()
}
