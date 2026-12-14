import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const html = readFileSync('dist/index.html', 'utf8').replace(/<script>[\s\S]*?<\/script>/g, '')
const browser = await chromium.launch({ headless: true })
try {
  const context = await browser.newContext({ isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  const page = await context.newPage()
  for (const [width, height] of [
    [568, 320],
    [667, 375],
    [844, 390],
    [850, 393],
    [851, 393],
    [852, 393],
    [896, 414],
    [932, 430],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await page.setContent(html)
    const result = await page.evaluate(() => {
      const $ = (id) => document.getElementById(id)
      $('loading').remove()
      document.body.classList.add('playing')
      document.body.toggleAttribute('data-express', true)
      $('trip').hidden = false
      $('trip').innerHTML = '<div><small>桜川線 开往 七里海岸</small><b>潮见大桥　余 105 秒</b></div>'
      $('place').textContent = '樱川町'
      document.querySelector('#locator .where span').textContent = '行程线路'
      $('action').textContent = '切换 · 观景侧窗'
      $('secondary').textContent = '坐在窗边'
      const read = (id) => $(id).getBoundingClientRect()
      const train = read('trip'),
        map = read('locator'),
        actions = read('sideActions')
      const overlap = (a, b) =>
        a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
      return {
        coarse: matchMedia('(pointer:coarse)').matches,
        separates: map.top - train.bottom >= 7,
        tap: $('locator').contains(
          document.elementFromPoint((map.left + map.right) / 2, (map.top + map.bottom) / 2),
        ),
        touch: map.height >= 44,
        unclipped: train.left >= 0 && train.right <= innerWidth && train.bottom <= innerHeight,
        placeHidden: getComputedStyle($('place')).display === 'none',
        controlsClear: !overlap(map, actions) && !overlap(train, actions),
      }
    })
    assert.deepEqual(
      Object.entries(result).filter(([, value]) => !value),
      [],
      width + '×' + height,
    )
  }
  console.log('Touch landscape HUD passed in 9 viewports')
} finally {
  await browser.close()
}
