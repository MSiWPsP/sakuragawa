import { action, at, box, collider, detail, label, lit, plane, pi, tube } from './kit.js'
import { roofAt } from './shelter.js'

export const riverSeat = { x: -34.15, z: -5.8, yaw: -pi / 2, pitch: -0.113 }
export const riverWalk = { x: -33.47, north: -16.51, south: 11, width: 1.86 }
const wood = '#7c5a4b',
  pale = '#ddc6a2',
  teal = '#49675f',
  dark = '#503c40'
const b = (x, y, z, w, h, d, c, m = detail) => box(x, y, z, w, h, d, c, m)
function board(x, z, yaw, title, caption) {
  at(x, 0, z, yaw, () => {
    b(0, 0.85, 0, 0.12, 1.7, 0.12, wood)
    b(0, 1.61, 0.05, 1.02, 0.53, 0.09, teal)
    plane(0, 1.67, 0.105, 0.91, 0.22, label(title, null, pale, 4.1, { font: 'serif' }))
    plane(0, 1.48, 0.105, 0.91, 0.125, label(caption, null, pale, 7.3))
  })
}
export function buildRiverWalk() {
  const { x, north, south, width } = riverWalk
  for (let z = north + 0.95; z < south - 0.4; z += 0.83) {
    b(x, 0.028, z, width, 0.035, 0.806, '#b8aaa0')
    for (const k of [-1, 1]) b(x + k * (width / 2 + 0.094), 0.043, z, 0.128, 0.057, 0.81, '#918578')
  }
  // Signs are landward of the walking lane and never block either old bridge.
  board(-34.91, 9.48, pi / 2, '花見川岸', '北橋 · 海岸通')
  board(-34.94, -14.86, pi / 2, '海岸通へ', '北橋を渡る')
  board(-32.2, 11.98, -pi / 2, '花見橋', '西岸 · 休憩所')
  const z = riverSeat.z
  b(-34.05, 0.014, z, 2.4, 0.026, 3.77, '#ba9c88')
  for (const k of [-1, 1]) {
    const pz = z + k * 1.59
    b(-35.04, 1.12, pz, 0.125, 2.24, 0.139, wood)
    b(-32.95, 1.12, pz, 0.125, 2.24, 0.139, wood)
    collider(-35.04, pz, 0.125, 0.139)
    collider(-32.95, pz, 0.125, 0.139)
    b(-34.07, 0.225, z + k * 0.56, 0.49, 0.45, 0.104, dark)
    b(-33.99, 2.25, pz, 2.43, 0.129, 0.088, wood)
  }
  box(-33.99, 2.38, z, 2.66, 0.13, 3.56, '#61706c', detail, 0, 0, 0.095)
  b(-34.37, 0.48, z, 0.66, 0.116, 1.96, wood)
  b(-34.66, 0.76, z, 0.13, 0.217, 1.97, wood)
  collider(-34.47, z, 0.56, 1.97)
  b(-34.35, 0.549, z + 0.52, 0.26, 0.022, 0.32, pale)
  for (let j = 0; j < 3; j++) b(-34.36, 0.563, z + 0.45 + 0.058 * j, 0.166, 0.004, 0.013, teal)
  tube(-34.73, 2.115, z, 0.073, 0.175, '#ffe3a7', 0.068, 8, lit)
  action(-33.7, z, 1.03, 'river-rest', '在花见川岸坐下')
  roofAt(-33.99, z, 2.65, 3.56, 2.43, '河岸小亭')
}
