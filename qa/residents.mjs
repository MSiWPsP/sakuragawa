import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const dir = 'qa/' + (process.argv[2] || 'residents'),
  errors = [],
  log = {}
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, offline: true })
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 600))
})
page.on('pageerror', (e) => errors.push(e.message))
const step = (ms) =>
  page.evaluate((t) => {
    advanceTime(t)
    return JSON.parse(render_game_to_text())
  }, ms)
const key = (a) => page.keyboard.press(a)
const move = async (k, t) => {
  await page.keyboard.down(k)
  await step(t)
  await page.keyboard.up(k)
  return step(190)
}
const warp = async (i) => {
  await key('m')
  await step(0)
  await page.locator('#index [data-to="' + i + '"]').click()
  return step(15)
}
const shot = async (name, ms = 1) => {
  const s = await step(ms)
  log[name] = s
  console.log(name, s.player, s.near || '', s.message || '', s.doorOpen)
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 95, animations: 'disabled' })
  return s
}
try {
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await step(0)
  await page.waitForTimeout(790)
  const start = await shot('street', 704)
  assert(start.residents.some((r) => r.action === '步行'))
  await warp(1)
  const greeting = await shot('passerby', 3400)
  assert.equal(greeting.near, 'resident')
  await key('e')
  const wave = await shot('greeting', 1300)
  assert(wave.residents.some((r) => r.name === '美咲' && r.action === '打招呼'))
  assert(wave.message.includes('美咲'))
  const after = await step(6100)
  assert(after.residents.some((r) => r.name === '美咲' && r.z < 6.9 && r.action !== '打招呼'))
  await warp(1)
  await move('w', 776)
  await move('d', 415)
  assert.equal((await step(20)).near, 'cat')
  await key('e')
  const kitten = await shot('kitten', 1090)
  assert.equal(kitten.cat.action, '蹭手')
  assert(kitten.player[1] < 1.1)
  assert((await step(1850)).player[1] > 1.54)
  await warp(1)
  await move('w', 1440)
  assert((await shot('entry', 70)).doorOpen > 0.95)
  await move('w', 603)
  await move('ArrowLeft', 827)
  await move('w', 522)
  const pos = await shot('register', 1620)
  assert(pos.inside && pos.near === 'resident')
  await key('e')
  const answer = await shot('checkout', 660)
  assert(answer.message.includes('葵'))
  await warp(1)
  await shot('facade', 4110)
  await move('w', 2330)
  const aisle = await shot('aisle', 3900)
  assert(aisle.inside)
  await key('t')
  await key('t')
  await shot('late', 3400)
  await warp(1)
  await shot('night', 3700)
  await warp(3)
  await move('w', 1880)
  await key('e')
  await shot('lanterns', 3400)
  assert.deepEqual(errors, [])
} finally {
  writeFileSync(dir + '/state.json', JSON.stringify({ errors, log }, null, 2))
  console.log('errors', errors)
  await browser.close()
}
