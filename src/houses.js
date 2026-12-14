import { townVenues } from './town-days.js'
import { schoolyard, publicSigns } from './town-rooms.js'
import { rooms } from './visits.js'
import { buildRoom } from './rooms.js'
import { roofAt } from './shelter.js'
import * as T from 'three'
import {
  at,
  collider,
  box,
  plane,
  triangle,
  rod,
  ring,
  tube,
  oval,
  shade,
  lamp,
  glow,
  label,
  texture,
  canvas,
  pi,
  pick,
  rnd,
  cream,
  red,
  iron,
  dark,
  lit,
  solids,
  detail,
  glowMat,
} from './kit.js'
import { tree, pot, bush, pine } from './nature.js'
import { vending } from './store.js'
const plaster = ['#efe4cd', '#ffe4bf', '#e4dcc8', '#c7d6cf', '#f0c99c', '#eadbc4']
const beams = ['#573431', '#664236', '#815b41', '#543d35']
const tile = ['#505c73', '#46526a', '#405962', '#564f59', '#5d5861']
const tileMat = new T.MeshLambertMaterial({
  vertexColors: true,
  map: texture(
    canvas(256, 128, (c, w, h) => {
      for (let i = 0; i < 8; i++) {
        let g = c.createLinearGradient(i * 32, 0, i * 32 + 32, 0)
        for (let [p, col] of [
          [0, '#9295a6'],
          [0.4, '#ced3e3'],
          [0.64, '#e0e6ee'],
          [0.8, '#858794'],
          [0.94, '#fff'],
          [1, '#d8def0'],
        ])
          g.addColorStop(p, col)
        c.fillStyle = g
        c.fillRect(i * 32, 0, 32, 128)
      }
      for (let j = 0; j < 4; j++) {
        c.fillStyle = '#0a163674'
        c.fillRect(0, j * 32, 256, 3)
      }
    }),
    true,
  ),
})
const glass = glowMat(0.038, 1.26)
export function roof(w, d, y, rise, col, trim, side = false) {
  at(0, y, 0, side ? pi / 2 : 0, () => {
    if (side) [w, d] = [d, w]
    const r = d / 2 + 0.62,
      a = Math.atan(rise / r),
      len = Math.hypot(r, rise)
    for (let s of [-1, 1]) {
      at(0, 0, 0, s === 1 ? 0 : pi, () => {
        box(0, rise / 2, r / 2, w + 1.23, 0.149, len, col, solids, a)
        plane(
          0,
          rise / 2 + 0.079,
          r / 2 + 0.016,
          w + 1.22,
          len,
          tileMat,
          col,
          0,
          a - pi / 2,
          0,
          w / 1.8,
          d / 2.15,
        )
        box(0, -0.046, r, w + 1.328, 0.143, 0.209, col)
        box(0, -0.165, r - 0.091, w + 1.298, 0.118, 0.152, trim)
        for (let k of [-1, 1]) {
          box(k * (w / 2 + 0.559), rise / 2 + 0.026, r / 2, 0.146, 0.285, len + 0.17, col, solids, a)
          box(k * (w / 2 + 0.515), rise / 2 - 0.18, r / 2, 0.132, 0.118, len, trim, detail, a)
        }
      })
    }
    box(0, rise + 0.107, 0, w + 1.376, 0.236, 0.287, col)
    rod([w / 2 + 0.763, rise + 0.24, 0], [-w / 2 - 0.763, rise + 0.24, 0], 0.119, col)
    for (let s of [-1, 1]) {
      at((s * w) / 2, 0, 0, (s * pi) / 2, () => {
        triangle([-d / 2, 0, 0], [d / 2, 0, 0], [0, rise, 0], cream)
        box(0, 0.127, 0.042, d + 0.19, 0.22, 0.114, trim)
        box(0, rise / 2, 0.042, 0.15, rise, 0.118, trim)
        for (let k of [-1, 1]) box(k * d * 0.22, rise * 0.293, 0.046, 0.105, rise * 0.545, 0.113, trim)
      })
    }
  })
}
function windows(x, y, z, w, h, timber, shoji = false, hidden = false) {
  const light = shoji || rnd() < 0.37
  const tint = light ? pick(['#ffdfa4', '#ffcb85', '#ffd390']) : pick(['#506579', '#536875', '#6e8795'])
  if (hidden) return
  box(x, y, z, w + 0.164, h + 0.127, 0.12, timber)
  box(x, y, z + 0.061, w, h, 0.052, tint, light ? glass : detail)
  box(x, y - h * 0.5, z + 0.084, w + 0.27, 0.11, 0.202, timber, detail)
  let n = shoji ? 9 : 4
  for (let j = 1; j < n; j++)
    box(x - w * 0.5 + (w * j) / n, y, z + 0.106, 0.038, h, 0.034, timber, detail)
  for (let i = 1; i < (shoji ? 4 : 2); i++)
    box(x, y - h * 0.5 + (i * h) / (shoji ? 4 : 2), z + 0.105, w, 0.042, 0.035, timber, detail)
}
export function lantern(x, y, z, scale = 1, s = '') {
  const col = pick(['#eb4934', '#ed5d40', '#dc3727'])
  at(x, y, z, 0, () => {
    oval(0, 0, 0, 0.216 * scale, 0.343 * scale, 0.216 * scale, col, lit)
    for (let f of [-1, 1]) tube(0, 0.297 * f * scale, 0, 0.131 * scale, 0.084 * scale, '#382438')
    for (let j = -3; j <= 3; j++)
      ring(
        0,
        j * 0.071 * scale,
        0,
        Math.sqrt(1 - (j * 0.206) ** 2) * 0.219 * scale,
        0.009 * scale,
        '#822e2a',
        detail,
        pi / 2,
      )
    if (s)
      plane(
        0,
        0,
        0.224 * scale,
        0.265 * scale,
        0.242 * scale,
        label(s, null, cream, 1, { font: 'serif', size: 0.93, night: 1 }),
      )
    lamp(0, 0, 0.248 * scale, 2.121 * scale)
  })
}
function awning(w, y, d, color) {
  box(0, y, d * 0.42, w, 0.108, d, color, solids, 0.18)
  box(0, y - 0.156, d * 0.9, w, 0.169, 0.124, color)
}
const shops = [
  ['御食事処', 'そば', '#32435d'],
  ['甘味処', '団子', '#ad4752'],
  ['喫茶店', '珈琲', '#43615f'],
  ['酒屋', '地酒', '#3f556c'],
  ['花の店', '花屋', '#bb5e63'],
  ['銭湯', 'ゆ', '#335b76'],
]
export function home(x, z, yaw, w = 7, d = 7, kind = -1, low = false) {
  at(x, 0, z, yaw, () => {
    const timber = pick(beams),
      col = pick(plaster),
      top = pick(tile),
      h = low ? 3.31 : rnd(5.51, 6.05),
      side = rnd() < 0.46
    const room = rooms.find((r) => r.cx === x && r.z === z)
    shade(0, 0, w * 1.75, d * 1.64)
    if (room) buildRoom(room, w, d, yaw, h, col)
    else {
      collider(0, 0, w + 0.09, d + 0.08, 'house')
      box(0, h / 2, 0, w, h, d, col, solids, 0, 0, 0, 0.39)
      box(0, 0.207, 0, w + 0.099, 0.409, d + 0.093, '#837772')
    }
    for (let sx of [-1, 1])
      for (let sz of [-1, 1]) box(sx * w * 0.496, h / 2, sz * d * 0.496, 0.173, h, 0.17, timber)
    box(0, h - 0.124, 0, w + 0.19, 0.241, d + 0.171, timber)
    if (!low) box(0, 2.973, 0, w + 0.126, 0.216, d + 0.148, timber)
    roofAt(x, z, d + 1.04, w + 1.04, h + 0.18)
    roof(w, d, h, low ? 1.38 : 1.73, top, timber, side)
    // Shop front and the private entrance.
    at(0, 0, d / 2, 0, () => {
      for (let s of [-1, 1]) {
        if (!room) box(s * w * 0.21, 1.51, 0, 0.112, 2.923, 0.152, timber)
        windows(s * w * 0.347, 1.545, 0.047, w * 0.219, 1.61, timber, true, !!room)
        if (!room) box(s * w * 0.345, 0.493, 0.087, w * 0.269, 0.545, 0.097, timber)
        if (!low) windows(s * w * 0.235, 4.311, 0.042, w * 0.331, 1.637, timber)
      }
      if (!room) box(0, 1.197, 0.106, 2.247, 2.394, 0.15, timber)
      windows(0, 1.319, 0.175, 1.917, 1.852, timber, true, !!room)
      if (!room) box(0, 1.19, 0.304, 0.064, 2.34, 0.058, timber)
      if (!room) box(0, 0.082, 0.398, 2.72, 0.162, 0.924, '#978c81')
      awning(w + 0.58, room ? 3.14 : 2.741, 1.088, top)
      if (!low && rnd() < 0.65) {
        box(0, 3.31, 0.439, w * 0.901, 0.166, 0.94, iron)
        box(0, 4.092, 0.857, w * 0.897, 0.085, 0.073, timber)
        for (let j = -11; j <= 11; j++)
          box(j * w * 0.04, 3.704, 0.852, 0.054, 0.779, 0.073, timber, detail)
      }
      const localVenue = townVenues[room?.kind]
      if (kind >= 0 || localVenue) {
        glow(0, 1.025, 8.39, 6.31)
        let [name, banner, bg] = shops[kind] || []
        if (!room) {
          box(0, 2.968, 0.366, 3.19, 0.726, 0.19, timber)
          plane(
            0,
            2.965,
            0.47,
            3.08,
            0.631,
            label(name, cream, timber, 4.83, { border: true, font: 'serif' }),
          )
          for (let j = -2; j <= 2; j++) {
            box(j * 0.511, 2.187, 0.64, 0.487, 0.712, 0.033, bg)
            if (Math.abs(j) < 2)
              plane(
                j * 0.511,
                2.17,
                0.662,
                0.397,
                0.382,
                label(
                  banner.length === 1 ? (j === 0 ? banner : '✿') : j === 0 ? '✿' : banner[j < 0 ? 0 : 1],
                  null,
                  cream,
                  1,
                  { font: 'serif', size: 0.89 },
                ),
              )
          }
        } else if (localVenue) {
          banner = localVenue.banner
          bg = localVenue.accent
        } else {
          banner = room.kind === 'post' ? '郵便' : room.kind === 'cafe' ? '珈琲' : '花屋'
          if (room.kind === 'post') bg = '#9f3937'
        }
        for (let j of [-2, -1, 1, 2])
          lantern(
            j * 1.17,
            2.156,
            0.868,
            1.09,
            localVenue
              ? room.kind === 'bath'
                ? 'ゆ'
                : localVenue.banner[0]
              : room?.kind === 'post'
                ? '〒'
                : j > 0
                  ? ['麺', '甘', '茶', '酒', '花', '湯'][kind]
                  : '桜',
          )
        at(-w * 0.465, 0, 0.67, -pi / 2, () => {
          box(0, 3.51, 0, 0.835, 2.07, 0.212, timber)
          for (let s of [1, -1])
            plane(
              0,
              3.51,
              s * 0.119,
              0.776,
              1.985,
              label(banner, bg, cream, 0.39, { vertical: true, border: true, night: 1.15 }),
              0xffffff,
              s === 1 ? 0 : pi,
            )
        })
        at(-1.726, 0, 1.176, 0.27, () => {
          box(0, 0.556, 0, 0.656, 1.072, 0.091, timber, solids, -0.16)
          box(0, 0.556, -0.208, 0.651, 1.066, 0.083, timber, solids, 0.22)
          plane(
            0,
            0.555,
            0.059,
            0.571,
            0.942,
            label(banner, '#324343', cream, 0.61, { vertical: true, border: true }),
            0xffffff,
            0,
            -0.16,
          )
          collider(0, -0.12, 0.66, 0.32)
        })
      } else {
        plane(
          1.239,
          1.677,
          0.084,
          0.143,
          0.56,
          label(pick(['山田', '鈴木', '山本', '小林']), cream, dark, 0.26, { vertical: true }),
        )
        box(1.506, 1.166, 0.196, 0.511, 0.328, 0.342, red)
        box(1.506, 1.225, 0.376, 0.361, 0.046, 0.017, dark, detail)
        box(-1.374, 2.089, 0.195, 0.182, 0.328, 0.196, '#ffe6ab', lit)
        lamp(-1.37, 2.09, 0.354, 1.27)
      }
      for (let k = 0; k < 3; k++) pot(w * 0.297 + k * 0.481, 0.51 + rnd(0, 0.27), rnd(0.71, 1.13))
      if (kind < 0 && !localVenue) bush(-w * 0.331, 0.79, 1.249, 0, true)
      shade(0, 0.246, w * 1.623, 2.806)
    })
    for (let k of [-1, 1])
      at((k * w) / 2, 0, 0, (k * pi) / 2, () => {
        windows(0, 1.517, 0.028, d * 0.41, 1.32, timber)
        if (!low) windows(0, 4.193, 0.02, d * 0.58, 1.389, timber)
        box(d * 0.348, h / 2, 0.033, 0.106, h, 0.119, timber)
        box(-d * 0.351, h / 2, 0.035, 0.11, h, 0.122, timber)
        box(0, 2.378, 0.218, d * 0.5, 0.076, 0.523, top, detail, 0.151)
        if (k === 1) {
          box(-1.087, 0.558, 0.216, 1.181, 0.751, 0.416, '#eedfc7')
          tube(-1.242, 0.558, 0.435, 0.296, 0.037, iron, 0.292, 16, detail, pi / 2)
          for (let i = -3; i <= 3; i++)
            box(-1.249, 0.558 + i * 0.071, 0.456, 0.529, 0.025, 0.019, '#eedfc7', detail)
        }
      })
    at(0, 0, -d / 2, pi, () => {
      windows(0.62, 1.683, 0.044, w * 0.38, 1.22, timber)
      if (!low) windows(-0.49, 4.25, 0.034, w * 0.582, 1.349, timber)
    })
    if (!low && rnd() < 0.48) {
      let x = -w * 0.19,
        z = -0.15,
        y = h + 2.36
      rod([x, h + 1, z], [x, y + 1, z], 0.031, iron)
      rod([x - 0.76, y + 0.78, z], [x + 0.76, y + 0.78, z], 0.032, iron)
      for (let i = -3; i <= 3; i++)
        rod([x + i * 0.22, y + 0.78, z - 0.28], [x + i * 0.22, y + 0.78, z + 0.28], 0.013, iron)
    }
  })
}
export function lots() {
  // West blocks, pitched roofs at alternating heights.
  for (const [z, k, low] of [
    [-32, 5],
    [-23, -1],
    [-10.19, 0],
    [-3.199, 1, true],
    [18, 2],
    [26, -1],
    [42, 3],
  ]) {
    home(-10.286, z, pi / 2, z === -3.199 ? 5.92 : 6.876, 8.72, k, low)
  }
  for (let [z, k] of [
    [-32, -1],
    [-23, 4],
    [-9, -1],
    [-0.6, -1],
    [6, 0],
    [21, 1],
    [29, -1],
    [39, 3],
  ]) {
    home(16.89, z, -pi / 2, z === 6 ? 5.34 : 6.591, 7.43, k, z === -9 || z === 29)
  }
  for (let [z, k] of [
    [-32, 3],
    [-23, -1],
    [21, 2],
    [30, 4],
    [39, -1],
  ]) {
    home(35.371, z, -pi / 2, 7.318, 9.47, k, z === 30)
  }
  schoolyard()
  publicSigns()
  for (let z of [-32, -23, -10, -2, 5, 18, 42])
    home(-39, z, pi / 2, 6.421, 7.286, z === 5 ? 2 : -1, z === -10)
  for (let z of [-28, -14, 3, 19, 34]) {
    for (let x of [-46, 42]) tree(x, z, rnd(1.16, 1.8), false)
  }
  for (let i = 0; i < 60; i++) {
    pine(pick([-1, 1]) * rnd(44.6, 50), rnd(-37, 51), rnd(0.89, 1.89))
    if (i % 2 === 0) {
      const x = rnd(-47, 46)
      pine(Math.abs(x - 5.73) < 10 ? x - 23 : x, rnd(48, 54), rnd(0.94, 2.11))
    }
  }
  for (const side of [-1, 1]) {
    for (const z of [50.6, 59.1, 67.6, 76.1]) {
      tree(5.73 + side * (5.55 + 0.42 * Math.cos(z)), z, 1.02 + 0.14 * Math.sin(z + side))
    }
  }
  for (let z of [-25, -5, 7.7, 21.3, 35]) tree(21.78, z, rnd(1.05, 1.36), z !== -5)
  for (let z of [-28, -4, 3, 17, 24, 43]) tree(29.896, z, rnd(0.93, 1.207), z !== 3)
  vending(-5.91, -5.211, pi / 2, true)
  vending(12.601, 2.97, -pi / 2)
  vending(-34.95, 13.72, pi / 2)
  for (let z of [-27, 2, 22]) tree(z === -27 ? -17.31 : -15.405, z, z === -27 ? 0.58 : 1.031, false)
}
