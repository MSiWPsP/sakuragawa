import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
const line = Number(process.argv[2] || 3)
assert.ok([3, 4].includes(line))
const b = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await b.newPage({
    viewport: { width: 896, height: 414 },
    isMobile: true,
    hasTouch: true,
    acceptDownloads: true,
  })
  p.setDefaultTimeout(11000)
  const errors = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const read = (ms) =>
    p.evaluate((ms) => {
      advanceTime(ms)
      return JSON.parse(render_game_to_text())
    }, ms || 0)
  const button = async (s) => {
    await p.locator(s).tap()
    return read(50)
  }
  const cmd = async (k) => {
    await p.keyboard.press(k)
    return read(30)
  }
  const move = async (k, t) => {
    if (t <= 5) return read()
    await p.keyboard.down(k)
    let s = await read(t)
    await p.keyboard.up(k)
    return read(170)
  }
  async function office() {
    await cmd('m')
    await button('#visitTab')
    await button('#index [data-to="12"]')
    const s = await move('w', 1400)
    assert.equal(s.room, '樱川邮局')
    return s
  }
  async function camera() {
    await cmd('p')
    const download = p.waitForEvent('download')
    const data = await button('#shoot')
    const event = await download
    assert.match(event.suggestedFilename(), /\.png$/)
    await cmd('p')
    return data
  }
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await p.waitForFunction(() => typeof render_game_to_text === 'function')
  await read()
  await office()
  await cmd('e')
  const card = await button('[data-do="visit-blank"]')
  assert.equal(card.shopping.postcard.phase, 'blank')
  await button('#outing [data-do="close"]:first-child')
  await cmd('m')
  await button('#excursion')
  let ride = await button('[data-do="express' + line + '"]')
  for (let i = 0; i < 10 && !ride.express; i++) ride = await read(3000)
  assert.equal(ride.express.line, line)
  const touch = await p.evaluate(() => {
    const t = document.querySelector('#trip').getBoundingClientRect(),
      r = document.querySelector('#locator').getBoundingClientRect()
    return r.top - t.bottom
  })
  assert.ok(touch >= 7)
  assert.equal((await camera()).shopping.postcard.phase, 'blank')
  await button('#locator')
  const arrival = await button('[data-do="fast-arrive"]')
  assert.equal(arrival.region, line)
  await move('ArrowRight', 288)
  await move('s', 4150)
  let point = await move('a', line === 3 ? 12700 : 8250)
  console.log('at crossing', line, point.player, point.yaw, point.near)
  if (line === 4) point = await move('s', 2170)
  console.log('near postcard spot', line, point.player, point.near)
  assert.equal(point.near, 'look')
  await cmd('e')
  assert.equal((await read()).shopping.postcard.phase, 'blank')
  const download = p.waitForEvent('download')
  const photo = await button('#shoot')
  assert.match((await download).suggestedFilename(), /\.png$/)
  assert.equal(photo.shopping.postcard.phase, 'exposed')
  assert.match(photo.shopping.postcard.image, /^data:image\/jpeg;base64,/)
  assert.equal(photo.shopping.postcard.line, line)
  await cmd('p')
  await button('#locator')
  await button('[data-do="platform"]')
  await cmd('e')
  assert.ok((await read()).express?.back)
  await button('#locator')
  assert.equal((await button('[data-do="fast-arrive"]')).region, 0)
  await office()
  const dark = await move('w', 1380)
  assert.equal(dark.near, 'visit-darkroom')
  await cmd('e')
  assert.equal((await button('[data-do="visit-print"]')).shopping.postcard.phase, 'printed')
  await button('#outing [data-do="close"]:first-child')
  await cmd('m')
  await button('#visitTab')
  await button('#index [data-to="12"]')
  const post = await move('a', 1530)
  console.log('at mailbox', post.player, post.near)
  assert.equal(post.near, 'postbox')
  assert.equal((await cmd('e')).shopping.postcard.phase, 'sent')
  await cmd('e')
  assert.equal((await read()).shopping.postcard.phase, 'sent')
  await office()
  assert.equal((await read()).shopping.postcard.phase, 'replied')
  await cmd('e')
  assert.ok(await p.locator('#outing blockquote').isVisible())
  await p.reload()
  await p.waitForFunction(() => typeof render_game_to_text === 'function')
  const after = await read()
  assert.equal(after.shopping.postcard.phase, 'replied')
  assert.equal(after.shopping.yen, 2000)
  assert.equal(after.shopping.rides, 2)
  assert.equal(after.shopping.ticket.to, 1)
  assert.deepEqual(errors, [])
  console.log('Complete postcard journey passed for S0' + (line + 1))
} finally {
  await b.close()
}
