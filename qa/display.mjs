import assert from 'node:assert/strict'
import { mobileResolution, pixelRatio } from '../src/display.js'

const device = mobileResolution()
const initial = device.scale
const phone = (low) => pixelRatio(390, 844, 3, true, low, device.scale)
assert.ok(phone(true) > 1.18 && phone(false) > phone(true))
assert.equal(phone(true), pixelRatio(844, 390, 3, true, true, initial))
assert.equal(pixelRatio(390, 844, 1, true, true, initial), 1)
assert.equal(pixelRatio(1280, 720, 2, false, false), 1.75)
assert.equal(pixelRatio(390, 844, 2, false, true), 1.18)
for (const low of [true, false]) {
  const ratio = pixelRatio(1024, 1366, 3, true, low)
  assert.ok(1024 * 1366 * ratio ** 2 <= (low ? 1120000 : 1450000) + 1)
}

function frames(count, ms) {
  let changes = 0
  for (let i = 0; i < count; i++) if (device.sample(ms)) changes++
  return changes
}
assert.equal(frames(1, 500), 0)
assert.equal(frames(88, 16), 0)
assert.equal(frames(75, 20), 0)
assert.equal(frames(50, 30), 1)
assert.ok(device.scale < initial)
assert.equal(frames(500, 30), 1)
assert.ok(phone(true) >= 1.18)
assert.equal(frames(188, 16), 0)
device.reset()
assert.equal(frames(94, 16), 0)
assert.equal(frames(1000, 16), 3)
assert.equal(phone(true), 1.8)
assert.equal(phone(false), 2)
console.log('Display budgets and adaptive scaling passed')
