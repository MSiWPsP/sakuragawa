import { roofAt } from './shelter.js'
import {
  at,
  box,
  collider,
  action,
  plane,
  label,
  tube,
  rod,
  detail,
  lit,
  pi,
  oval,
  moving,
  effects,
} from './kit.js'

const start = 47.28,
  top = 56.2,
  end = 64.2,
  rise = 1.46
const ramps = [21.2, 33.1]
const deckLeft = 15.4,
  deckRight = 39
const tiles = [
  [25.2, 58.2, 1],
  [28.3, 58.2, 3],
  [28.3, 61.0, 4],
  [25.2, 61.0, 2],
]
const colors = ['#d47678', '#577b8c', '#a1a855', '#d39a5a']
const wood = '#7a5040',
  deep = '#4b3e41',
  cream = '#f5dfae',
  green = '#506557',
  red = '#954947'
export function inHillWalk(x, z) {
  if (z < start || z > end) return false
  if (z >= top - 0.13) return x > deckLeft && x < deckRight
  return ramps.some((cx) => Math.abs(cx - x) < 1.52)
}
export function hillHeight(x, z) {
  if (!inHillWalk(x, z)) return 0
  return rise * Math.max(0, Math.min(1, (z - start) / (top - start)))
}
export function hillTile(x, z) {
  return tiles.findIndex(([u, v]) => Math.hypot(x - u, z - v) < 0.68)
}
export function hillStep(state, tile) {
  if (tile === state.hillTile) return null
  state.hillTile = tile
  if (tile < 0) return null
  if (tile === state.hillSequence) state.hillSequence++
  else state.hillSequence = tile === 0 ? 1 : 0
  const complete = state.hillSequence === tiles.length
  if (complete) state.hillSequence = 0
  return { note: tiles[tile][2], complete }
}
const b = (x, y, z, w, h, d, c, m = detail) => box(x, y, z, w, h, d, c, m)
function plaque(x, y, z, w, h, text, color = deep) {
  b(x, y, z, w + 0.12, h + 0.12, 0.063, wood)
  plane(
    x,
    y,
    z + 0.034,
    w,
    h,
    label(text, color, cream, w / h, { border: true, font: 'serif', night: 0.95 }),
  )
}
function rail(x, z) {
  const y = hillHeight(x, z)
  b(x, y + 0.44, z, 0.095, 0.88, 0.095, deep)
  tube(x, y + 0.91, z, 0.072, 0.064, cream, 0.055, 8, detail)
}
export function buildHillWalk() {
  roofAt(18.8, 60.7, 2.04, 3.65, 3.82, '展望休憩所')
  const half = (top - start) * 0.5
  const pitch = -Math.atan(rise / (top - start))
  for (const cx of ramps) {
    box(cx, rise * 0.5 - 0.058, start + half, 3.26, 0.116, 2 * half + 0.17, '#b29e82', detail, pitch)
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 4; i++) rail(cx + side * 1.39, start + 0.25 + i * 2.13)
      rod(
        [cx + side * 1.41, 0.72, start + 0.22],
        [cx + side * 1.41, rise + 0.72, top],
        0.046,
        wood,
        0.046,
        detail,
        7,
      )
    }
    at(cx, 0, start - 0.59, pi, () => {
      b(1.29, 1.08, 0, 0.091, 2.16, 0.105, wood)
      plaque(1.28, 1.86, 0, 1.52, 0.31, '花見坂 · 見晴らし', red)
    })
  }
  b(
    (deckLeft + deckRight) * 0.5,
    rise - 0.095,
    (top + end) * 0.5,
    deckRight - deckLeft,
    0.189,
    end - top,
    '#c5a67b',
  )
  for (let z = top + 0.22; z < end; z += 0.47)
    b((deckLeft + deckRight) * 0.5, rise + 0.007, z, deckRight - deckLeft, 0.016, 0.035, '#927251')
  for (const x of [16.2, 22.8, 30.5, 38.2])
    for (const z of [56.6, 63.1]) {
      b(x, 0.65, z, 0.23, 1.33, 0.24, wood)
      b(x, 0.17, z, 0.55, 0.31, 0.55, '#9c9184')
    }
  for (let i = 0; i <= 12; i++) rail(15.72 + i * 1.9, 63.88)
  rod([15.72, rise + 0.76, 63.88], [38.52, rise + 0.76, 63.88], 0.053, wood, 0.052, detail, 6)
  for (const x of [15.65, 38.75]) {
    for (let i = 0; i <= 4; i++) rail(x, 56.5 + i * 1.78)
    rod([x, rise + 0.76, 56.5], [x, rise + 0.76, 63.62], 0.05, wood, 0.05, detail, 6)
  }

  // Open-sided public shelter with a view over the tracks rather than another shop.
  at(18.7, rise, 60.7, pi / 2, () => {
    b(0, 0.44, 0, 2.58, 0.104, 0.49, wood)
    b(0, 0.68, -0.22, 2.58, 0.16, 0.083, wood)
    for (const k of [-1, 1]) {
      b(k * 0.94, 0.19, 0, 0.13, 0.38, 0.37, deep)
      b(k * 1.58, 1.19, -0.71, 0.12, 2.38, 0.12, wood)
      b(k * 1.58, 1.19, 0.81, 0.12, 2.38, 0.12, wood)
      collider(k * 1.58, -0.71, 0.12, 0.12)
      collider(k * 1.58, 0.81, 0.12, 0.12)
    }
    box(0, 2.43, 0.1, 3.64, 0.13, 2.03, green, detail, 0.12)
    plaque(0, 2.13, 0.88, 2.12, 0.27, '花見坂 展望休憩所', green)
    collider(0, -0.08, 2.55, 0.46)
    action(0, 1.12, 1.48, 'hill-seat', '在展望亭坐下看电车')
  })
  at(36.12, rise, 58.57, pi, () => {
    b(0, 0.8, 0, 1.1, 1.59, 0.19, wood)
    plaque(0, 1.55, 0.1, 1.38, 0.45, '花見坂 時刻表', red)
    plaque(0, 1.0, 0.1, 1.06, 0.36, '上り　下り', deep)
    collider(0, 0, 1.11, 0.19)
    action(0, 0.8, 1.31, 'hill-clock', '翻看花见坂时刻牌')
  })
  for (const [i, [x, z, key]] of tiles.entries()) {
    b(x, rise + 0.026, z, 1.26, 0.042, 1.26, colors[i])
    plaque(x, rise + 0.18, z + 0.54, 0.29, 0.21, String(key), deep)
    const pulse = moving(() => oval(x, rise + 0.095, z, 0.6, 0.055, 0.6, colors[i], lit))
    pulse.visible = false
    effects.push((s) => {
      pulse.visible = s.region === 0 && !s.express && s.hillTile === i
    })
  }
}
