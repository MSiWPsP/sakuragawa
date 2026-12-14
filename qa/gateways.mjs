import { chromium } from 'playwright'
import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const dir = 'qa/' + (process.argv[2] || 'gateways')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'],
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
const move = async (k, t) => {
  await page.keyboard.down(k)
  await step(t)
  await page.keyboard.up(k)
  return step(250)
}

const shot = async (name, ms = 0) => {
  const s = await step(ms)
  console.log(name, s.mode, s.player, s.near, s.tram.waiting, s.express?.d.toFixed(2))
  log[name] = s
  await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 94, animations: 'disabled' })
  return s
}
const click = async (id) => {
  await step(0)
  await page.click(id, { timeout: 4000 })
  return step(80)
}

// Use only street crossings and platform controls. No warps.
async function run(k, ms) {
  await page.keyboard.down('Shift')
  await move(k, ms)
  await page.keyboard.up('Shift')
}
async function reset() {
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  assert((await step(0)).audio)
  await page.waitForTimeout(800)
  await move('ArrowRight', 8.3)
  await page.waitForFunction(() => window.gameAudio?.state === 'running')
}
try {
  const probe = await build({
    entryPoints: ['qa/clearance.js'],
    bundle: true,
    globalName: 'probe',
    write: false,
  })
  await page.addScriptTag({ content: probe.outputFiles[0].text })
  console.log('Rail clearance poses', await page.evaluate(() => probe.check()))
  await page.addInitScript(() => {
    window.AudioContext = class extends AudioContext {
      constructor(...args) {
        super(...args)
        window.gameAudio = this
      }
    }
  })
  for (const [i, line] of [
    [0, 3],
    [2, 4],
    [1, 3],
    [0, 4],
    [2, 3],
    [1, 4],
  ]) {
    const alternate = line !== (i === 2 ? 4 : 3)
    await reset()
    if (!alternate && i === 0) {
      await key('v')
      await run('w', 9460)
      assert.equal((await shot('coast')).audio, false)
      await move('ArrowRight', 285)
      await shot('north')
      await reset()
    }
    if (!alternate && i === 2) {
      await run('s', 4010)
      await move('ArrowRight', 1450)
      await shot('south')
      await reset()
    }
    await run('w', 1040)
    await run('d', 1726)
    await run(i === 2 ? 's' : 'w', [7050, 2450, 3610][i])
    assert.equal((await shot('platform' + i)).near, 'rail' + i)
    await key(i === 1 ? 'q' : 'e')
    assert.equal((await shot('menu' + i)).mode, 'pass')
    assert.equal(await page.locator('#outing .lineChoice').count(), 2)
    let s
    if (alternate) {
      await key(String(line + 1))
      s = await step(80)
    } else s = await click('[data-do="express' + line + '"]')
    if (!s.express) {
      assert.equal(s.tram.waiting, i)
      for (let n = 0; n < 35 && !s.express; n++) s = await step(950)
    }
    assert.equal(s.journey.from, i)
    assert.equal(s.journey.to, line)
    assert.equal(s.tram.z, [-28, -2, 34][i])
    if (alternate) {
      const gate = await shot('through' + i, i === 1 ? 11600 : 14100)
      assert(gate.tram.travel && gate.express.auto)
      const arrival = await shot('arrival' + i, 120000)
      assert.equal(arrival.region, line)
      assert.equal(arrival.shopping.ticket.from, i)
      continue
    }
    await shot('board' + i)
    await key('e')
    await key('e')
    for (const t of [4400, 3500, 2000, 2200, 2500]) await shot('front' + i + '-' + t, t)
    if (i === 0)
      for (const d of [486, 567, 648, 729]) {
        const e = (await step(0)).express
        const target = 3 + 6.5 + ((d - e.startD) * 95) / (1080 - e.startD)
        await shot('tower' + d, 1000 * (target - e.elapsed - 1.7))
        await shot('under' + d, 1230)
        await step(900)
      }
    const end = await shot('end' + i, 120000)
    assert.equal(end.region, line)
    assert.equal(end.shopping.ticket.from, i)
  }
  assert.deepEqual(errors, [])
} finally {
  writeFileSync(dir + '/state.json', JSON.stringify({ errors, log }, null, 2))
  if (errors.length) console.log(errors.join().slice(0, 1100))
  await browser.close()
}
