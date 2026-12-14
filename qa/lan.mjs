import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { host } from '../lan.mjs'
const { url, server } = await host()
const { origin, hash } = new URL(url),
  code = hash.slice(1)
const dir = 'qa/' + (process.argv[2] || 'lan-test')
mkdirSync(dir, { recursive: true })
const errors = []
let browser
try {
  const post = (data, site = origin) =>
    fetch(origin + '/walk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', origin: site },
      body: JSON.stringify(data),
    })
  const sample = { id: '0'.repeat(32), code, x: 1, z: 1, speed: 3, yaw: 0, mode: 'walk' }
  assert.equal((await post({ ...sample, code: 'x' })).status, 403)
  assert.equal((await post(sample, 'http://foreign.invalid')).status, 403)
  assert.equal((await post({ ...sample, x: null })).status, 400)
  assert.equal((await post({ ...sample, pad: 'x'.repeat(1300) })).status, 413)
  assert.equal((await fetch(origin + '/lan.mjs')).status, 404)
  assert(!(await (await fetch(origin)).text()).includes(code))
  for (let i = 0; i <= 8; i++)
    assert.equal((await post({ ...sample, id: String(i).repeat(32) })).status, i === 8 ? 409 : 200)
  for (let i = 0; i < 8; i++)
    assert.equal((await post({ ...sample, id: String(i).repeat(32), leave: true })).status, 204)
  console.log('LAN server guards and room limit passed')
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
  })
  const state = (page, ms = 0) =>
    page.evaluate((t) => {
      advanceTime(t)
      return JSON.parse(render_game_to_text())
    }, ms)
  const join = async () => {
    const page = await browser.newPage({ viewport: { width: 1104, height: 690 } })
    page.on('pageerror', (e) => errors.push(e.stack))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.goto(url)
    await state(page)
    return page
  }
  const a = await join(),
    b = await join()
  const wait = async (page, fn) => page.waitForFunction(fn, undefined, { timeout: 12000, polling: 95 })
  await wait(a, () => JSON.parse(render_game_to_text()).lan.peers.length === 1)
  await wait(b, () => JSON.parse(render_game_to_text()).lan.slot !== null)
  await b.keyboard.down('w')
  await state(b, 1120)
  await b.keyboard.up('w')
  await b.keyboard.down('ArrowLeft')
  await state(b, 1740)
  await b.keyboard.up('ArrowLeft')
  const other = await state(b, 300)
  assert.notEqual((await state(a)).lan.slot, other.lan.slot)
  await wait(a, () => JSON.parse(render_game_to_text()).lan.peers[0]?.yaw > 3)
  await b.keyboard.press('g')
  await wait(a, () => JSON.parse(render_game_to_text()).lan.peers[0]?.wave)
  await state(a, 125)
  const view = await state(a, 350)
  assert(Math.abs(view.lan.peers[0].z - other.player[2]) < 0.02)
  await a.screenshot({ path: dir + '/friend.jpg' })
  await a.keyboard.press('m')
  await state(a)
  await a.screenshot({ path: dir + '/map.jpg' })
  assert.equal(await a.locator('#friends circle').count(), 1)
  await b.keyboard.press('m')
  await state(b)
  for (const page of [a, b]) {
    await page.click('#visitTab')
    await page.click('#index [data-to="6"]')
    await state(page, 50)
  }
  await b.keyboard.down('w')
  await state(b, 1910)
  await b.keyboard.up('w')
  assert.equal((await state(b, 300)).room, '木漏日咖啡')
  await wait(a, () => JSON.parse(render_game_to_text()).lan.peers[0]?.x < -8)
  await a.keyboard.down('w')
  await state(a, 1230)
  await a.keyboard.up('w')
  await state(a, 400)
  await a.screenshot({ path: dir + '/friendsCafe.jpg' })
  await b.keyboard.press('e')
  const seated = await state(b, 350)
  assert.equal(seated.mode, 'sit')
  await wait(a, () => JSON.parse(render_game_to_text()).lan.peers[0]?.mode === 'sit')
  await a.keyboard.press('e')
  const together = await state(a, 620)
  assert.equal(together.mode, 'sit')
  assert.notDeepEqual(together.player, seated.player)
  await a.screenshot({ path: dir + '/tea.jpg' })
  for (const p of [a, b]) {
    await p.keyboard.press('m')
    await state(p)
    await p.click('#excursion')
    await state(p)
    await p.click('[data-do="express3"]')
    let boarding = await state(p, 150)
    for (let n = 0; n < 35 && boarding.tram.waiting >= 0; n++) boarding = await state(p, 900)
    await wait(p, () => JSON.parse(render_game_to_text()).express?.run > 0)
  }
  await wait(a, () => JSON.parse(render_game_to_text()).lan.peers[0]?.service === 3)
  const first = await state(a),
    second = await state(b)
  assert.equal(first.express.run, second.express.run)
  assert(Math.abs(first.express.elapsed - second.express.elapsed) < 1)
  await b.keyboard.press('q')
  await state(b, 15000)
  await wait(a, () => JSON.parse(render_game_to_text()).lan.peers[0]?.seated)
  await a.keyboard.down('ArrowLeft')
  await state(a, 1040)
  await a.keyboard.up('ArrowLeft')
  await state(a, 14000)
  await a.screenshot({ path: dir + '/friendsRail.jpg' })
  for (const p of [a, b]) assert.equal((await state(p, 115000)).region, 3)
  await wait(a, () => JSON.parse(render_game_to_text()).lan.peers[0]?.region === 3)
  await a.keyboard.press('m')
  await state(a)
  await a.waitForSelector('#awayFriends circle')
  await a.screenshot({ path: dir + '/beachMap.jpg' })
  await b.close()
  await wait(a, () => JSON.parse(render_game_to_text()).lan.peers.length === 0)
  assert.deepEqual(errors, [])
  console.log('Two browser contexts passed movement, waving, map, cafe and disconnect')
} finally {
  if (errors.length) console.log(errors.join().slice(0, 500))
  await browser?.close()
  server.close()
  server.closeAllConnections()
}
