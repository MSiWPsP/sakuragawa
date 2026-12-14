import assert from 'node:assert/strict'
import { cleanPostcard, exposeCard, moveCard, replyText, takeCard } from '../src/postcards.js'
import { reflectionBuffer } from '../src/display.js'

assert.equal(cleanPostcard(undefined), null)
assert.equal(cleanPostcard({ phase: 'exposed', line: 2 }), null)
for (const line of [3, 4]) {
  const p = { yen: 2000, rides: 0, visited: 0 }
  assert.equal(exposeCard(p, { line, spot: 1, minute: 721, weather: 0 }), false)
  assert.equal(takeCard(p), true)
  assert.equal(takeCard(p), false)
  assert.equal(moveCard(p, 'printed', 'sent'), false)
  assert.ok(exposeCard(p, { line, spot: 1, minute: 721, weather: 0, image: '" onclick="bad()' }))
  assert.equal(p.postcard.image, '')
  assert.ok(moveCard(p, 'exposed', 'printed'))
  assert.equal(exposeCard(p, { line, spot: 1, minute: 722, weather: 0 }), false)
  assert.ok(moveCard(p, 'printed', 'sent'))
  assert.equal(moveCard(p, 'printed', 'sent'), false)
  assert.ok(moveCard(p, 'sent', 'replied'))
  assert.ok(replyText(p.postcard))
  assert.ok(takeCard(p))
  assert.equal(p.lastPostcard.phase, 'replied')
  assert.equal(p.yen, 2000)
  assert.equal(p.rides, 0)
}
for (const [w, h] of [
  [900, 1900],
  [1900, 900],
  [1100, 1100],
]) {
  const [x, y] = reflectionBuffer(w, h)
  const [a, b] = reflectionBuffer(w, h, true)
  assert.ok(x * y <= 181440)
  assert.ok(a * b <= 308160)
  assert.ok(a >= x && b >= y)
  assert.ok(Math.abs(x / y - w / h) < 0.01)
}
console.log('Postcard state and mobile reflection budgets passed')
