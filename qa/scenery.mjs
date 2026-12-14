import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const dir = 'qa/' + (process.argv[2] || 'scenery')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = [],
  log = {}
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, offline: true })
const watch = (p) => {
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || /GL_INVALID|shader error/i.test(m.text())) errors.push(m.text())
  })
}
watch(page)
const key = (k) => page.keyboard.press(k)
const step = (ms = 0, p = page) =>
  p.evaluate((t) => {
    advanceTime(t)
    return JSON.parse(render_game_to_text())
  }, ms)
const shot = async (name, ms = 100, p = page) => {
  const s = await step(ms, p)
  log[name] = s
  console.log(name, s.player, s.render.quality, s.render.triangles)
  assert(s.render.calls > 0)
  const gl = await p.evaluate(() => {
    const gl = document.querySelector('#view').getContext('webgl2')
    return gl.getError() || gl.isContextLost()
  })
  assert(!gl)
  await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 97, animations: 'disabled' })
}
const move = async (k, ms) => {
  await page.keyboard.down(k)
  await step(ms)
  await page.keyboard.up(k)
  return step(220)
}
const warp = async (i, p = page) => {
  await p.keyboard.press('m')
  await step(0, p)
  await p.locator('#index [data-to="' + i + '"]').click()
  await p.keyboard.press('h')
  return step(3400, p)
}
const quality = async (mode) => {
  if ((await step()).render.quality === mode) return
  if (await page.locator('body.clear').count()) await key('h')
  await key('Escape')
  await step()
  await page.locator('#quality').click()
  await key('Escape')
  assert.equal((await step()).render.quality, mode)
}
const load = async (p) => {
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await step(0, p)
  await p.waitForTimeout(770)
}
const all = process.argv.length < 4
const run = (id) => all || process.argv.includes(id)
try {
  await load(page)
  await quality('fine')
  if (run('peak')) {
    await warp(0)
    await shot('town')
    await warp(5)
    await shot('bay')
    await move('ArrowLeft', 84)
    await move('r', 77)
    await key('p')
    for (let i = 0; i < 9; i++) await page.mouse.wheel(0, -90)
    await step(30)
    await shot('summit')
    await key('p')
    await key('h')
    await key('t')
    await shot('dusk')
    await key('t')
    await shot('moon')
    await key('t')
  }
  if (run('pine')) {
    await warp(4)
    await move('d', 1230)
    await move('w', 1190)
    await move('ArrowRight', 625)
    await move('r', 230)
    await shot('garden')
    await warp(4)
    await move('d', 1760)
    await move('ArrowRight', 150)
    await move('r', 135)
    await shot('pines')
    await move('w', 1810)
    await move('ArrowRight', 104)
    await move('r', 239)
    await shot('bark')
    await key('t')
    await shot('gold')
    await key('t')
    await key('t')
    await warp(4)
    await move('a', 1940)
    await move('w', 2740)
    await move('ArrowLeft', 278)
    await move('r', 269)
    await shot('grove')
  }
  if (run('water')) {
    await warp(3)
    await move('w', 1930)
    await key('e')
    await shot('river', 3420)
    await move('w', 420)
    await move('c', 459)
    await shot('current')
    await move('c', 213)
    await move('ArrowLeft', 218)
    await shot('pool')
    await key('t')
    await key('t')
    await move('r', 393)
    await move('ArrowRight', 218)
    await shot('night', 360)
    await key('t')
    await quality('fast')
    await warp(3)
    await move('w', 1930)
    await key('e')
    await move('c', 166)
    await shot('fastRiver', 3140)
    await warp(5)
    await shot('fastBay')
    await quality('fine')
    await warp(5)
    await move('d', 1220)
    await move('w', 1270)
    await move('c', 291)
    await shot('swell')
    await move('c', 302)
    await shot('shore')
    await move('r', 325)
    await move('ArrowRight', 235)
    await shot('light')
    await key('y')
    await shot('rain', 6500)
    await key('y')
    await shot('storm', 7300)
  }
  if (run('phone')) {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      offline: true,
    })
    watch(p)
    await load(p)
    await warp(5, p)
    await shot('phoneSea', 120, p)
    await warp(3, p)
    await p.keyboard.down('w')
    await step(1930, p)
    await p.keyboard.up('w')
    await step(220, p)
    await p.keyboard.press('e')
    await shot('phoneRiver', 3260, p)
    await p.close()
  }
} finally {
  writeFileSync(dir + '/scenes.json', JSON.stringify({ errors, log }, null, 2))
  console.log(errors.slice(0, 2))
  await browser.close()
}
assert.deepEqual(errors, [])
