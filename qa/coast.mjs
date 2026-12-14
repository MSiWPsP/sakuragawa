import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const dir = 'qa/' + (process.argv[2] || 'coast')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, offline: true })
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
const shot = async (name, ms = 0) => {
  const s = await step(ms)
  console.log(name, s.mode, s.player, s.express?.landmark, s.region, s.render.calls)
  log[name] = s
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  return s
}
const click = async (id) => {
  await step(0)
  await page.click(id, { timeout: 4000 })
  return step(80)
}
try {
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await step(0)
  await page.waitForTimeout(800)
  await key('m')
  await click('#excursion')
  await click('[data-do="express3"]')
  async function atDistance(d, label) {
    const s = await step(0)
    const e = s.express
    const elapsed = e.wait + 6.5 + ((e.back ? 1080 - d : d) * (e.duration - 13)) / 1080
    return shot(label, (elapsed - e.elapsed) * 1000)
  }
  async function weather(hour, sky = 'sun') {
    await key('b')
    await click('[data-do="hour-' + hour + '"]')
    await click('[data-do="sky-' + sky + '"]')
    await click('[data-do="pace-0"]')
    await key('b')
  }
  await atDistance(410, 'reveal')
  await atDistance(483, 'bay')
  await atDistance(553, 'sails')
  await atDistance(602, 'fuji')
  await atDistance(627, 'wings')
  await atDistance(658, 'glide')
  await atDistance(681, 'coast')
  for (let i = 0; i < 3; i++) await key('e')
  await page.keyboard.down('ArrowLeft')
  await step(545)
  await page.keyboard.up('ArrowLeft')
  await atDistance(697, 'crossing')
  await atDistance(712, 'cabin')
  await atDistance(745, 'headland')
  await key('e')
  await atDistance(797, 'beacon')
  await atDistance(906, 'shore')
  await step(26000)
  assert.equal((await step(1000)).region, 3)
  await key('e')
  await weather(1215)
  await atDistance(807, 'lightNight')
  await weather(720)
  await atDistance(799, 'noonLight')
  const day = await atDistance(645, 'day')
  assert.equal(day.express.back, true)
  // Check the feathers at maximum in-game magnification during a close pass.
  await key('p')
  await key('h')
  for (let i = 0; i < 11; i++) await page.mouse.wheel(0, -100)
  await atDistance(642, 'gliding')
  await atDistance(639, 'wingtip')
  await atDistance(636, 'flight')
  await atDistance(632, 'wingbeat')
  await atDistance(628, 'plumage')
  await key('p')
  await weather(1070)
  await atDistance(612, 'gold')
  await page.setViewportSize({ width: 390, height: 844 })
  await atDistance(579, 'portrait')
  await page.setViewportSize({ width: 1280, height: 720 })
  await weather(1215)
  await atDistance(536, 'night')
  await weather(720, 'rain')
  await atDistance(456, 'rain')
  const home = await step(60000)
  assert.equal(home.region, 0)
  assert.equal(home.mode, 'walk')
  assert.deepEqual(errors, [])
} finally {
  writeFileSync(dir + '/state.json', JSON.stringify({ errors, log }, null, 2))
  if (errors.length) console.log(errors.join().slice(0, 1100))
  await browser.close()
}
