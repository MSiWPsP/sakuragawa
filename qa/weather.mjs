import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir = 'qa/' + (process.argv[2] || 'weather')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, offline: true })
const errors = [],
  metrics = {},
  log = {}
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text())
})
const step = (ms) =>
  page.evaluate((t) => {
    advanceTime(t)
    return JSON.parse(render_game_to_text())
  }, ms)
const shot = async (name, dt = 0) => {
  const s = await step(dt)
  assert(s.render.calls > 0)
  const state = await page.evaluate(() => {
    const gl = document.querySelector('#view').getContext('webgl2')
    const rgba = new Uint8Array(4)
    gl.readPixels(
      Math.floor(gl.drawingBufferWidth / 2),
      Math.floor(gl.drawingBufferHeight / 2),
      1,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      rgba,
    )
    return { error: gl.getError(), lost: gl.isContextLost(), brightness: rgba[0] + rgba[1] + rgba[2] }
  })
  assert.equal(state.error, 0, name + ' GL error')
  assert(!state.lost && state.brightness > 8, name + ' empty image')
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 96, animations: 'disabled' })
  console.log(
    name,
    s.climate.time,
    s.climate.conditions,
    s.climate.shelter,
    s.climate.umbrella,
    s.climate.wet,
  )
  log[name] = s
  return s
}
const key = (k) => page.keyboard.press(k)
const move = async (k, t) => {
  await page.keyboard.down(k)
  await step(t)
  await page.keyboard.up(k)
  await step(160)
}
const warp = async (i) => {
  await key('m')
  await step(0)
  await page.locator('#index [data-to="' + i + '"]').click()
  await step(1)
}
async function rate(name) {
  if (process.argv.includes('--quick')) return
  await page.evaluate(() => resumeTime())
  await page.waitForTimeout(300)
  const sample = () =>
    page.evaluate(() => ({
      time: performance.now(),
      frame: JSON.parse(render_game_to_text()).render.frame,
    }))
  const a = await sample()
  await page.waitForTimeout(2050)
  const b = await sample()
  await step(0)
  metrics[name + 'Fps'] = +(((b.frame - a.frame) * 1000) / (b.time - a.time)).toFixed(1)
}
async function quality(mode) {
  const s = await step(0)
  if (s.render.quality !== mode) {
    await key('Escape')
    await step(0)
    await page.locator('#quality').click()
    await key('Escape')
  }
  assert.equal((await step(0)).render.quality, mode)
}
try {
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await step(0)
  await page.waitForTimeout(855)
  await quality('fine')
  const click = (code) =>
    page
      .locator('[data-do="' + code + '"]')
      .first()
      .click({ timeout: 4000 })
  await click('climate')
  await click('pace-0')
  await click('hour-350')
  const dawn = await shot('panel', 100)
  assert.equal(dawn.climate.time, '05:50')
  await key('Escape')
  assert.equal((await shot('dawn', 2500)).climate.time, '05:50')
  await key('b')
  await step(0)
  await click('rainWalk')
  const wet = await shot('rain', 4900)
  assert(wet.climate.rain > 0.4 && wet.climate.reflecting && wet.climate.umbrella)
  assert(wet.residents.some((r) => r.umbrella))
  assert(wet.cats.every((cat) => cat.sheltered))
  await key('p')
  assert(!(await step(1)).climate.umbrella)
  await key('p')
  assert((await step(1)).climate.umbrella)
  await move('r', 300)
  await shot('up', 310)
  await move('c', 300)
  await key('u')
  assert(!(await shot('road', 500)).climate.umbrella)
  await move('c', 222)
  await shot('ground', 500)
  await key('t')
  await key('y')
  await shot('storm', 4710)
  assert((await step(1)).audio)
  await key('u')
  await warp(1)
  await shot('store', 400)
  await move('w', 1380)
  const eave = await shot('door', 500)
  assert(eave.climate.shelter === '屋檐' && !eave.climate.umbrella)
  await move('w', 762)
  await move('ArrowRight', 1710)
  const dry = await shot('inside', 500)
  assert(dry.inside && dry.climate.shelter === '便利店')
  await warp(2)
  assert.equal((await shot('platform', 200)).climate.shelter, '站台')
  await warp(0)
  assert((await step(90)).climate.umbrella)
  await key('u')
  await shot('avenue', 550)
  await rate('storm')
  await key('v')
  assert.equal((await step(1)).audio, false)
  await key('y')
  const after = await shot('after', 5900)
  assert(after.climate.rain < 0.02 && after.climate.wet > 0.68)
  await key('t')
  await shot('clearing', 400)
  await key('y')
  await shot('dry', 53300)
  const sunny = await step(0)
  assert(sunny.climate.wet < 0.001 && sunny.cats.every((c) => !c.sheltered))
  await key('b')
  await step(0)
  await click('pace-12')
  await page.locator('#timeline').fill('1420')
  await key('Escape')
  const midnight = await shot('midnight', 3000)
  assert(Math.abs(midnight.climate.minute - 16) < 0.01)
  assert.equal(midnight.climate.time, '00:16')
  await key('b')
  await step(0)
  await click('pace-4')
  await click('hour-720')
  await key('Escape')
  const noon = await shot('noon', 3200)
  assert(Math.abs(noon.climate.minute - 732.8) < 0.01)
  await key('b')
  await step(0)
  await click('pace-1')
  await click('sky-auto')
  await key('Escape')
  for (const [time, mode] of [
    [135000, 'rain'],
    [70000, 'storm'],
    [80000, 'clearing'],
    [67000, 'sun'],
  ]) {
    const current = await step(time)
    assert.equal(current.climate.conditions, mode)
  }
  await key('b')
  await step(0)
  await click('hour-720')
  await click('sky-sun')
  await key('Escape')
  await step(50000)
  await quality('fast')
  await key('y')
  await key('t')
  await shot('fast', 5100)
  await key('b')
  await step(0)
  await click('reflect')
  await key('Escape')
  assert((await shot('force', 320)).climate.reflecting)
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('phone', 500)
  await click('climate')
  await shot('phonepanel', 50)
  await page.setViewportSize({ width: 852, height: 393 })
  await shot('widepanel', 50)
  await click('reflect')
  await key('Escape')
  const off = await step(60)
  assert(off.climate.reflection === 'off' && !off.climate.reflecting)
  const phone = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
    viewport: { width: 390, height: 844 },
    offline: true,
  })
  phone.on('pageerror', (e) => errors.push(e.message))
  await phone.goto(pathToFileURL(resolve('dist/index.html')).href)
  await phone.waitForTimeout(820)
  await phone.locator('#clock').tap()
  await phone.locator('[data-do=rainWalk]').tap()
  const touch = async () =>
    phone.evaluate(() => {
      advanceTime(1500)
      return JSON.parse(render_game_to_text())
    })
  const first = await touch()
  assert(first.climate.umbrella && first.climate.conditions === 'rain')
  await phone.screenshot({ path: dir + '/touch-rain.jpg', quality: 95 })
  await phone.locator('#parasol').tap()
  assert(!(await touch()).climate.umbrella)
  await phone.locator('#clock').tap()
  await phone.locator('#reflections').tap()
  await phone.locator('#climate .close').tap()
  assert((await touch()).climate.reflecting)
  await phone.screenshot({ path: dir + '/touch-mirror.jpg', quality: 95 })
  await phone.close()
  assert.deepEqual(errors, [])
} finally {
  writeFileSync(dir + '/report.json', JSON.stringify({ errors, metrics, log }, null, 2))
  console.log('errors', errors.length, metrics)
  await browser.close()
}
