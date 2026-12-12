import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir = 'qa/' + (process.argv[2] || 'lighting')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, offline: true })
const errors = [],
  metrics = {}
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
    gl.readPixels(720, 450, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rgba)
    return { error: gl.getError(), lost: gl.isContextLost(), brightness: rgba[0] + rgba[1] + rgba[2] }
  })
  assert.equal(state.error, 0, name + ' GL error')
  assert(!state.lost && state.brightness > 8, name + ' empty image')
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 96, animations: 'disabled' })
  console.log(name, s.player, s.render.triangles)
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
  await shot('street', 1000)
  await key('t')
  await shot('dusk', 200)
  await key('t')
  await shot('night', 200)
  await key('t')
  await warp(3)
  await move('w', 1930)
  await key('e')
  await shot('river', 3090)
  await key('t')
  await key('t')
  await shot('lanterns', 100)
  await key('t')
  await move('ArrowRight', 412)
  await move('r', 536)
  await shot('crown')
  await warp(4)
  await shot('shrine', 3050)
  await warp(0)
  await move('w', 3110)
  await move('ArrowLeft', 279)
  await move('r', 355)
  await shot('detail')
  await warp(0)
  await rate('street')
  await warp(3)
  await move('w', 1930)
  await key('e')
  await rate('river')
  await quality('fast')
  await warp(0)
  await shot('fast', 790)
  await rate('fast')
  await quality('fine')
  await shot('restored', 150)
  await warp(3)
  await move('w', 1930)
  await key('e')
  await move('w', 364)
  await move('c', 492)
  await shot('water', 2890)
  console.log(metrics)
} finally {
  writeFileSync(dir + '/metrics.json', JSON.stringify({ errors, metrics }, null, 2))
  await browser.close()
}
assert.deepEqual(errors, [])
