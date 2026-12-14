import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

// Render only the offline build; use the regular map, controls, and persistent pocket.
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM || undefined,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 720, height: 390 },
    isMobile: true,
    hasTouch: true,
    offline: true,
  })
  p.setDefaultTimeout(60000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(String(e))
    console.error(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const snap = async (name) => {
    if (!process.env.TOWN_SHOTS) return
    mkdirSync('qa/town-days', { recursive: true })
    await p.screenshot({ path: 'qa/town-days/' + name + '.png' })
  }
  const read = (ms = 0) =>
    p.evaluate((ms) => {
      advanceTime(ms)
      return JSON.parse(render_game_to_text())
    }, ms)
  const key = async (k) => {
    await p.keyboard.press(k)
    return read(35)
  }
  const tap = async (selector) => {
    await p.locator(selector).tap()
    return read(30)
  }
  const play = (op) => tap('#outing [data-do="visit-' + op + '"]')
  const walkIn = async (id, name) => {
    await key('m')
    await tap('#visitTab')
    await tap('#index [data-to="' + id + '"]')
    await p.keyboard.down('w')
    await read(id === 12 ? 1400 : 1150)
    await p.keyboard.up('w')
    const s = await read(165)
    console.log('Entering', name, s.room, s.player, s.near)
    await snap(id)
    assert.equal(s.room, name)
    assert.equal(s.near, id === 12 ? 'visit-post' : 'visit-town')
  }
  // A pre-diary save with both home vases and a return ticket must survive the upgrade.
  await p.addInitScript(() => {
    const id = 'sakuragawa.pocket.v1'
    if (!localStorage.getItem(id))
      localStorage.setItem(
        id,
        JSON.stringify({
          yen: 2000,
          bag: Array(8).fill(0),
          rides: 2,
          orders: 0,
          visited: 10,
          vase2: 2,
          vase5: 1,
          ticket: { from: 3, to: 1, minute: 1040 },
        }),
      )
  })
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await p.waitForFunction(() => typeof render_game_to_text === 'function')
  await read()
  await walkIn(12, '樱川邮局')
  await key('e')
  assert.equal((await play('blank')).shopping.postcard.phase, 'blank')
  await key('Escape')
  await walkIn(13, '汐风旧书店')
  await key('e')
  for (const i of [0, 1, 2, 0]) await play('page' + i)
  assert.equal((await read()).shopping.town.books, 7)
  await snap('books')
  await key('Escape')
  await walkIn(14, '海岸汤')
  assert.equal((await key('q')).mode, 'sit')
  assert.equal((await key('q')).mode, 'venue')
  assert.equal((await play('wipe')).shopping.town.bath, true)
  assert.match(await p.locator('#outing').innerText(), /永远给你留着/)
  await snap('bath')
  await key('Escape')
  assert.equal((await key('e')).mode, 'walk')
  await walkIn(15, '花见坂游戏厅')
  await key('e')
  await play('brake')
  // Move only the marker clock: the grade is computed by the normal input handler.
  const freeze = async (ms) =>
    p.locator('.townCab.rolling').evaluate((el, ms) => {
      const animation = el.getAnimations()[0]
      animation.pause()
      animation.currentTime = ms
    }, ms)
  await freeze(900)
  const best = (await key('e')).shopping.town.best
  assert.ok(best !== null && best <= 1)
  await snap('arcade')
  await key('Enter')
  await freeze(200)
  assert.equal((await play('brake')).shopping.town.best, best)
  await key('Escape')
  await walkIn(16, '樱川小学校')
  await key('e')
  for (const i of [1, 2]) await key('' + i)
  assert.equal((await read()).shopping.town.bell, false)
  for (const i of [1, 3, 4, 2]) await play('note' + i)
  assert.equal((await read()).shopping.town.bell, true)
  await snap('school')
  await p.reload()
  await p.waitForFunction(() => typeof render_game_to_text === 'function')
  const { shopping } = await read()
  assert.deepEqual(shopping.town, { books: 7, bath: true, bell: true, best })
  assert.equal(shopping.postcard.phase, 'blank')
  assert.equal(shopping.yen, 2000)
  assert.equal(shopping.vase2, 2)
  assert.equal(shopping.vase5, 1)
  assert.deepEqual(shopping.ticket, { from: 3, to: 1, minute: 1040 })
  assert.equal(shopping.rides, 2)
  await key('i')
  assert.match(await p.locator('#outing .townJournal summary').innerText(), /6 \/ 6/)
  assert.deepEqual(errors, [])
  console.log('Old town visits, linked activities, diary, postcard persistence passed.')
} finally {
  await browser.close()
}
