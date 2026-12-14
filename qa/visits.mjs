import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const dir = 'qa/' + (process.argv[2] || 'rooms')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, offline: true })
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
const warp = async (i) => {
  await key('m')
  await step(0)
  await page.click('#visitTab')
  if (i === 6) await shot('map')
  await page.locator('#index [data-to="' + i + '"]').click()
  return step(15)
}
const shot = async (name, ms = 0) => {
  const s = await step(ms)
  log[name] = s
  console.log(name, s.player, s.mode, s.near, s.room, s.message)
  assert(s.render.calls > 0)
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 96, animations: 'disabled' })
  return s
}

const click = async (op) => {
  await step(0)
  await page.click('#outing [data-do="' + op + '"]', { timeout: 3000 })
  return step(470)
}
try {
  page.setDefaultTimeout(6000)
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  if (errors.length) throw Error(errors.join())
  await step(0)
  await page.waitForTimeout(850)
  const names = ['木漏日咖啡', '海风花店', '樱坂小宅', '月见茶房', '日和花坊', '青叶町屋']
  for (let i = 0; i < 6; i++) {
    await warp(6 + i)
    await shot('door' + i)
    const time = [1990, 1490, 1790, 2060, 2000, 1540][i]
    await move('w', time)
    const inside = await shot('room' + i)
    assert.equal(inside.room, names[i])
    if (i === 0) {
      await key('q')
      await shot('cafe')
      const order = await click('visit-latte')
      assert.equal(order.shopping.yen, 1720)
      await shot('cup')
      await key('q')
      assert.equal((await step(1700)).shopping.sips, 2)
      await key('i')
      await click('putaway')
      await key('e')
      assert.equal((await shot('seat', 350)).mode, 'sit')
      await key('e')
    }
    if (i === 1) {
      await key('e')
      await shot('flowers')
      const order = await click('visit-flowers2')
      assert.equal(order.shopping.yen, 1360)
      await shot('bouquet')
    }
    if (i === 2) {
      await key('q')
      await shot('home')
      assert.equal((await click('visit-vase')).shopping.vase2, 2)
      await key('e')
      assert.equal((await shot('tatami', 400)).mode, 'sit')
      await key('e')
    }
    const out = await move('s', time + 150)
    assert.equal(out.room, undefined)
  }
  await page.reload()
  assert.equal((await step(0)).shopping.vase2, 2)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(750)
  await warp(10)
  await move('w', 1920)
  await key('e')
  await shot('mobile')
  assert.equal((await click('visit-flowers1')).shopping.flowers, 1)
  assert.deepEqual(errors, [])
} finally {
  writeFileSync(dir + '/log.json', JSON.stringify({ log, errors }, null, 2))
  if (errors.length) console.log(errors.join().slice(0, 600))
  await browser.close()
}
