import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const p = await browser.newPage({
    viewport: { width: 896, height: 414 },
    hasTouch: true,
    isMobile: true,
    offline: true,
  })
  p.setDefaultNavigationTimeout(60000)
  const errors = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  const step = (t) =>
    p.evaluate((t) => {
      advanceTime(t)
      return JSON.parse(render_game_to_text())
    }, t || 0)
  const tap = async (s) => {
    await p.locator(s).tap({ timeout: 12000 })
    return step(40)
  }
  const press = async (k) => {
    await p.keyboard.press(k)
    return step(30)
  }
  const move = async (k, t) => {
    await p.keyboard.down(k)
    await step(t)
    await p.keyboard.up(k)
    return step(170)
  }
  async function go(axis, goal) {
    let s = await step(),
      i = axis === 'x' ? 0 : 2
    for (let j = 0; j < 4 && Math.abs(goal - s.player[i]) > 0.16; j++) {
      const d = goal - s.player[i]
      s = await move(axis === 'x' ? (d > 0 ? 'd' : 'a') : d > 0 ? 's' : 'w', Math.abs(d) * 305)
    }
    assert.ok(Math.abs(goal - s.player[i]) < 0.5, `${axis} ${goal}, got ${s.player}`)
    return s
  }
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await p.waitForFunction(() => typeof render_game_to_text === 'function')
  await step()
  await press('m')
  await tap('#index [data-to="3"]')
  const aligned = await move('ArrowRight', 870)
  assert.ok(Math.abs(aligned.yaw) < 0.04, JSON.stringify(aligned.player))
  await go('x', -20.25)
  await go('z', 44.8)
  await go('z', 74)
  assert.match(await p.locator('#place').innerText(), /青叶村步道/)
  const guard = await move('d', 1800)
  assert.ok(guard.player[0] < -18.23)
  await go('x', -20.25)
  await go('z', 104.2)
  await go('x', -14.8)
  const shop = await go('z', 110.55)
  assert.equal(shop.area, '青叶村')
  assert.equal(shop.near, 'aoba-note')
  assert.equal(shop.shopping.rides, 0)
  await tap('#action')
  assert.match(await p.locator('#notice').innerText(), /新茶到货|热茶/)
  if (process.env.AOBA_SHOT) await p.screenshot({ path: process.env.AOBA_SHOT })
  await press('m')
  assert.equal(await p.locator('#land').evaluate(e => e.ownerSVGElement.getAttribute('viewBox')), '-47 40 95 93')
  await press('m')
  await go('z', 104.2)
  await go('x', -20.25)
  await go('z', 44.8)
  assert.notEqual((await step()).area, '青叶村')
  assert.equal((await step()).shopping.rides, 0)
  assert.deepEqual(errors, [])
  console.log('Aoba gate, railing, shop, village map and real walk back passed')
} finally {
  await browser.close()
}
