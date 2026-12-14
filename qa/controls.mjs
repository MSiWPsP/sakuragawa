import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const url = pathToFileURL(resolve('dist/index.html')).href
const browser = await chromium.launch({
  headless: true,
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const dir = 'qa/' + (process.argv[2] || 'controls')
mkdirSync(dir, { recursive: true })
let issues = [],
  results = {}
function verify(flag, msg) {
  results[msg] = flag
  if (!flag) issues.push(msg)
}
const page = await browser.newPage({ viewport: { width: 1536, height: 864 } })
page.on('pageerror', (e) => issues.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') issues.push(m.text())
})
const init = async (p = page) => {
  await p.goto(url)
  await p.waitForFunction(() => window.render_game_to_text !== undefined)
  await p.waitForTimeout(1020)
}
const frame = (ms = 0, p = page) =>
  p.evaluate((t) => {
    advanceTime(t)
    return JSON.parse(render_game_to_text())
  }, ms)
const state = (p = page) => p.evaluate(() => JSON.parse(render_game_to_text()))
const press = (k) => page.keyboard.press(k)
async function move(keys, ms) {
  for (const k of keys) await page.keyboard.down(k)
  const st = await frame(ms)
  for (const k of keys) await page.keyboard.up(k)
  return st
}
async function shot(name, p = page) {
  await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
}
async function warp(i) {
  await press('m')
  await frame()
  await page.locator('#index [data-to="' + i + '"]').click()
  return frame(20)
}
async function rate(name) {
  await page.evaluate(() => resumeTime())
  await page.waitForTimeout(260)
  const t0 = Date.now(),
    a = await state()
  await page.waitForTimeout(2050)
  const b = await state()
  results[name] = (((b.render.frame - a.render.frame) * 1000) / (Date.now() - t0)).toFixed(1)
  await frame()
}
try {
  await init()
  await rate('initial fps')
  await shot('opening')
  await press('f')
  await page.waitForTimeout(625)
  verify(await page.evaluate(() => !!document.fullscreenElement), 'fullscreen')
  await press('f')
  await page.waitForTimeout(475)
  verify(await page.evaluate(() => !document.fullscreenElement), 'exit fullscreen')
  let a = await move(['w', 'Shift'], 1600)
  verify(a.speed > 5 && a.player[2] < 10.4, 'sprint')
  await frame(300)
  a = await move(['d'], 3700)
  verify(a.player[0] > 2.9 && a.player[0] < 3.6, 'rail fence')
  await press('m')
  await frame()
  const paused = await move(['s'], 450)
  verify(a.player[2] === paused.player[2], 'menu pause')
  await press('Escape')
  await frame()
  await warp(0)
  await move(['w'], 1725)
  await frame(310)
  a = await move(['d'], 2850)
  verify(a.player[0] > 8.3, 'train crossing')
  await shot('east')
  await warp(0)
  a = await move(['w', 'Shift'], 12300)
  verify(a.player[2] < -39 && a.player[2] > -40, 'north bound')
  await frame(200)
  await shot('end')
  await warp(1)
  await move(['w'], 1138)
  await frame(300)
  await move(['d'], 390)
  a = await frame(200)
  verify(a.near === 'cat', 'near cat')
  await press('e')
  a = await frame(20)
  verify(a.message.includes('喵'), 'cat')
  await move(['c'], 680)
  await shot('cat')
  await warp(1)
  await move(['a'], 1290)
  await frame(300)
  await move(['w'], 931)
  a = await frame(200)
  verify(a.near === 'soda', 'near machine')
  await press('e')
  a = await frame(20)
  verify(a.message.includes('汽水'), 'soda')
  await shot('machine')
  await warp(3)
  await move(['w'], 1930)
  await frame(300)
  await press('e')
  await frame(3500)
  await rate('river fps')
  await shot('river')
  await press('t')
  await press('t')
  await frame(3500)
  await shot('river-night')
  await warp(4)
  await frame(3500)
  await shot('shrine-night')
  await press('t')
  await warp(0)
  await frame(19000)
  await shot('moving')
  async function quickRide() {
    await press('e')
    verify((await frame()).mode === 'pass', 'platform choices')
    await page.click('[data-do="quick-ride"]')
  }
  a = await warp(2)
  await quickRide()
  a = await frame(75)
  verify(a.tram.waiting === 1, 'wait')
  await press('e')
  a = await frame(75)
  verify(a.tram.waiting === -1, 'cancel wait')
  await quickRide()
  a = await frame(19400)
  verify(a.mode === 'ride', 'auto board')
  a = await frame(9900)
  verify(a.mode === 'walk' && a.tram.i === 0, 'coastal station')
  await shot('coastal-platform')
  await quickRide()
  a = await frame(2100)
  await press('e')
  a = await frame(80)
  verify(a.mode === 'walk' && a.player[0] > 8, 'early exit')
  await press('v')
  a = await frame(20)
  verify(!a.audio, 'mute')
  await warp(0)
  a = await move(['s', 'Shift'], 9500)
  verify(a.player[2] > 47 && a.player[2] < 47.35, 'south bound')
  await move(['ArrowLeft'], 1739)
  await shot('south')
  await warp(3)
  a = await move(['w', 'Shift'], 5100)
  verify(a.player[0] < -43 && a.player[0] > -43.25, 'west bound')
  await shot('west')
  await warp(4)
  a = await move(['d', 'Shift'], 2200)
  verify(a.player[0] > 43 && a.player[0] < 43.3, 'east bound')
  await move(['ArrowRight'], 869)
  await shot('east-edge')
  await warp(0)
  for (let j = 0; j < 10; j++) {
    a = await frame(62000)
    verify(
      a.tram.z >= -28 && a.tram.z <= 34 && a.mode === 'walk' && a.player.every(Number.isFinite),
      'service minute ' + (j + 1),
    )
  }
  await shot('after-10-minutes')
  await press('h')
  a = await frame(20)
  verify(a.hidden, 'hide hud')
  await press('h')
  await page.reload()
  await page.waitForTimeout(1100)
  a = await frame()
  verify(a.stamps === 63, 'local stamps')
  const mobile = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  mobile.on('pageerror', (e) => issues.push(e.message))
  await init(mobile)
  await shot('touch', mobile)
  await frame(0, mobile)
  const cdp = await mobile.context().newCDPSession(mobile)
  const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const pos = await mobile.locator('#stick').boundingBox()
  const pad = { x: pos.x + pos.width * 0.5, y: pos.y + pos.height * 0.5, id: 1 }
  const view = { x: 612, y: 173, id: 2 }
  await touch('touchStart', [pad])
  await touch('touchStart', [pad, view])
  await touch('touchMove', [
    { ...pad, y: pad.y - 41 },
    { ...view, x: 525 },
  ])
  a = await frame(520, mobile)
  verify(a.speed > 3 && a.player[2] < 17 && a.yaw > 0.3, 'multitouch movement + look')
  await touch('touchEnd', [])
  a = await frame(500, mobile)
  verify(a.speed < 0.02, 'touch release')
  await mobile.locator('#locator').tap()
  await frame(0, mobile)
  await shot('touchmap', mobile)
  await mobile.locator('#index [data-to="4"]').tap()
  a = await frame(100, mobile)
  verify(a.area === '樱川神社', 'tap to jump')
  for (const width of [390, 320]) {
    await mobile.setViewportSize({ width, height: 844 })
    await mobile.waitForFunction(() => {
      const view = document.querySelector('#view')
      return Math.abs(view.width / view.height - innerWidth / innerHeight) < 0.002
    })
    await frame(30, mobile)
    await shot('touchPortrait' + (width === 390 ? '' : width), mobile)
    const display = await mobile.evaluate(() => {
      const view = document.querySelector('#view')
      const brand = document.querySelector('.brand').getBoundingClientRect()
      const tools = document.querySelector('.tools').getBoundingClientRect()
      return {
        ratio: view.width / innerWidth,
        gap: tools.left - brand.right,
      }
    })
    verify(display.gap >= 0, 'toolbar fits ' + width)
    verify(display.ratio > 1.18 && display.ratio <= 1.8, 'touch resolution ' + width)
  }
} finally {
  console.log(results, issues)
  writeFileSync(dir + '/report.json', JSON.stringify({ results, issues }, null, 2))
  await browser.close()
}
assert.deepEqual(issues, [])
