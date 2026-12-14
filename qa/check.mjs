import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const name = process.argv[2] || 'check',
  dir = 'qa/' + name
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const issues = [],
  log = [],
  expect = (ok, msg) => {
    if (!ok) issues.push(msg)
  }
const url = pathToFileURL(resolve('dist/index.html')).href
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
page.on('pageerror', (e) => issues.push(e.message))
page.on('console', (msg) => {
  if (msg.type() === 'error') issues.push(msg.text())
})
const step = (ms) =>
  page.evaluate((t) => {
    advanceTime(t)
    return JSON.parse(render_game_to_text())
  }, ms)
const key = (k) => page.keyboard.press(k)
const click = async (sel) => page.locator(sel).first().click({ timeout: 12000 })
const down = async (k, t) => {
  for (let code of k.split(' ')) await page.keyboard.down(code)
  const result = await step(t)
  for (let code of k.split(' ')) await page.keyboard.up(code)
  return result
}
const shot = async (name) => {
  let state = await page.evaluate(() => JSON.parse(render_game_to_text()))
  log.push([name, state])
  console.log(name, state.player, state.mode, state.near, state.message, state.render.triangles)
  await page.screenshot({
    path: dir + '/' + name + '.jpg',
    quality: 93,
    animations: 'disabled',
    timeout: 30000,
  })
  writeFileSync(dir + '/state.json', JSON.stringify(log, null, 2))
}
async function jump(i) {
  await key('m')
  await step(0)
  await click('#index [data-to="' + i + '"]')
  await step(20)
}
try {
  const start = Date.now()
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await page.waitForFunction(() => window.render_game_to_text !== undefined)
  await step(0)
  await page.waitForTimeout(850)
  console.log(
    'ready',
    Date.now() - start,
    await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2')
      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    }),
  )
  await shot('start')
  await click('[data-do=help]')
  await shot('help')
  await click('#quality')
  await click('#motion')
  await click('#quality')
  await click('#help .close')
  await step(0)
  await click('#locator')
  await shot('map')
  await click('#index [data-to="1"]')
  await step(1)
  await shot('shop')
  await down('w', 2330)
  let s = await step(250)
  await shot('aisle')
  expect(s.inside && s.near === 'snack', 'store access')
  await key('e')
  s = await step(10)
  expect(s.message.includes('饭团'), 'snack prompt')
  s = await down('w', 3050)
  expect(s.player[2] > 0.07 && s.player[2] < 1, 'store back wall')
  await jump(3)
  await down('w', 1930)
  s = await step(170)
  await shot('bridge')
  expect(s.near === 'river' && s.player[1] > 2, 'on bridge')
  await key('e')
  s = await step(30)
  await shot('canal')
  expect(s.audio, 'river audio')
  await jump(4)
  await shot('shrine')
  await down('Shift w', 2560)
  s = await step(150)
  expect(s.near === 'fortune', 'shrine reachable')
  await key('e')
  s = await step(60)
  await shot('fortune')
  expect(s.message.includes('吉'), 'fortune')
  await jump(5)
  await shot('sea')
  await down('w', 485)
  s = await step(200)
  await key('e')
  s = await step(540)
  await shot('bench')
  expect(s.mode === 'sit', 'bench')
  await key('e')
  await jump(0)
  await jump(2)
  await shot('station')
  await key('e')
  expect((await step(0)).mode === 'pass', 'station choice')
  await click('[data-do="quick-ride"]')
  s = await step(4250)
  await shot('car')
  expect(s.mode === 'ride' && s.tram.travel, 'ride')
  s = await step(9900)
  await shot('arrival')
  expect(s.mode === 'walk' && s.tram.i === 2, 'arrival')
  expect(s.stamps === 63, 'stamps')
  await jump(0)
  await click('#clock')
  expect((await step(0)).mode === 'climate', 'time and weather panel')
  await click('[data-do=hour-1070]')
  await click('#climate .close')
  expect((await step(350)).sky === 1, 'sunset')
  await shot('sunset')
  await key('t')
  expect((await step(350)).sky === 2, 'night')
  await shot('night')
  await key('t')
  await step(0)
  await click('[data-do=photo]')
  await click('#zoom')
  s = await step(55)
  await shot('photo')
  expect(s.fov === 39, 'zoom')
  const download = page.waitForEvent('download', { timeout: 15000 })
  await click('#shoot')
  const file = await download
  await file.saveAs(dir + '/souvenir.png')
  await key('p')
  await step(10)
  await page.mouse.move(556, 325)
  await page.mouse.down()
  await page.mouse.move(240, 398)
  await page.mouse.up()
  s = await step(0)
  expect(s.yaw > 1.1, 'mouse drag')
  await shot('street')
  await page.mouse.click(544, 277)
  await page.waitForTimeout(220)
  s = await step(0)
  expect(s.locked, 'pointer lock')
  await page.evaluate(() => document.exitPointerLock())
  await step(20)
  await page.setViewportSize({ width: 393, height: 852 })
  await jump(0)
  await shot('mobile')
  await click('#locator')
  await shot('mobile-map')
  await click('#map .close')
  await page.setViewportSize({ width: 852, height: 393 })
  await step(15)
  await shot('landscape')
  console.log('total ms', Date.now() - start)
} finally {
  console.log('issues', issues)
  writeFileSync(dir + '/issues.json', JSON.stringify(issues))
  await browser.close()
}
assert.deepEqual(issues, [])
