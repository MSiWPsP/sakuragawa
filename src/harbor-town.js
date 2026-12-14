import { pier, beachHeight } from './harbor-pier.js'
import {
  at,
  box,
  plane,
  label,
  tube,
  triangle,
  rod,
  oval,
  detail,
  lit,
  pi,
  sin,
  cos,
  smallDevice,
} from './kit.js'

export const harborVenues = [
  {
    id: 'gearhouse',
    name: '旧船具屋',
    kind: 'gear',
    subtitle: '古い船具店 · SHICHIRI',
    x: 22,
    z: -21,
    w: 6.9,
    d: 7.2,
    door: 'west',
    radius: 1.12,
    block: [
      [23.27, -23.04, 0.35, 0.77],
      [23.27, -18.96, 0.35, 0.77],
      [25.1, -21, 0.31, 2.55],
    ],
  },
  {
    id: 'fish-coop',
    name: '渔协值班所',
    kind: 'coop',
    subtitle: '漁業協同組合 · SHICHIRI',
    x: 22,
    z: 5,
    w: 7.4,
    d: 7.8,
    door: 'west',
    radius: 1.12,
    block: [
      [23.27, 2.96, 0.35, 0.77],
      [23.27, 7.04, 0.35, 0.77],
      [25.1, 5, 0.31, 2.55],
    ],
  },
]
const wood = '#744d36',
  ink = '#232e35',
  sand = '#e1c9a1',
  fog = '#f5e5ca'
const red = '#ac483c',
  blue = '#39636b',
  rope = '#96846c',
  white = '#eee2c1'
const b = (x, y, z, w, h, d, c, m = detail) => box(x, y, z, w, h, d, c, m)
function plaque(x, y, z, w, h, text, tint = blue) {
  b(x, y, z, w + 0.12, h + 0.11, 0.06, wood)
  plane(
    x,
    y,
    z + 0.035,
    w,
    h,
    label(text, tint, white, w / h, { border: true, font: 'serif', night: 0.74 }),
  )
}
function crate(x, z, y = 0.03, tint = wood) {
  b(x, y + 0.32, z, 0.89, 0.61, 0.61, tint)
  for (const k of [-1, 1]) {
    b(x + k * 0.39, y + 0.31, z + 0.314, 0.08, 0.59, 0.03, sand)
    b(x, y + 0.08 + (k + 1) * 0.24, z + 0.316, 0.84, 0.033, 0.041, ink)
  }
}
function float(x, y, z, color) {
  oval(x, y, z, 0.132, 0.203, 0.132, color, detail)
  tube(x, y + 0.198, z, 0.037, 0.097, wood, 0.036, 8, detail)
}
function shelf(v) {
  const tint = v.kind === 'gear' ? blue : red
  for (let i = 0; i < 3; i++) b(0, 0.49 + i * 0.59, -3.09, 5.08, 0.084, 0.52, wood)
  for (const k of [-1, 1]) b(k * 2.48, 1.19, -3.12, 0.07, 2.38, 0.61, wood)
  for (let i = 0; i < 6; i++) {
    const x = -2.09 + i * 0.76
    if (v.kind === 'gear') {
      float(x, 0.72, -2.99, i % 2 ? blue : red)
      float(x + 0.23, 1.31, -2.98, i % 2 ? sand : blue)
      if (i % 2 === 0) crate(x + 0.05, -3.03, 1.68, '#85705e')
    } else {
      b(x, 1.22, -2.89, 0.32, 0.25, 0.035, i % 2 ? '#cda78b' : white)
      b(x, 1.68, -3.04, 0.084, 0.27, 0.34, i % 3 ? '#6f7760' : red)
    }
  }
  plaque(0, 2.22, -2.97, 2.29, 0.28, v.kind === 'gear' ? '修理・ロープ' : '当番・船便', tint)
  for (const k of [-1, 1]) {
    b(k * 2.04, 0.51, -1.27, 1.39, 0.97, 0.56, '#977255')
    b(k * 2.04, 1.03, -1.27, 1.53, 0.11, 0.68, wood)
    if (v.kind === 'gear') {
      for (let i = 0; i < 4; i++)
        rod(
          [k * 2.05 - 0.25, 1.09, -1.47 + i * 0.11],
          [k * 2.05 + 0.35, 1.11, -1.43 + i * 0.11],
          0.022,
          rope,
          0.014,
          detail,
          6,
        )
    } else {
      b(k * 2.04, 1.115, -1.29, 0.61, 0.061, 0.37, white)
      b(k * 2.04, 1.146, -1.29, 0.083, 0.03, 0.29, blue)
    }
  }
}
function house(v) {
  const tint = v.kind === 'gear' ? blue : red
  const w = v.w,
    d = v.d,
    front = d / 2
  at(v.x, 0, v.z, -pi / 2, () => {
    b(0, 0.038, 0, w, 0.076, d, '#bba287')
    for (let j = 0; j < 10; j++)
      b(0, 0.079, -front + ((j + 0.5) * d) / 10, w, 0.025, d / 10 - 0.018, j % 2 ? '#ac805e' : '#b9906c')
    b(0, 1.47, -front, w, 2.94, 0.16, fog)
    for (const k of [-1, 1]) {
      b(k * (w / 2 - 0.05), 1.48, 0, 0.15, 2.96, d, fog)
      const span = w / 2 - 0.99
      b(k * (0.99 + span / 2), 1.5, front, span, 3, 0.15, tint)
      for (let j = 0; j < 4; j++)
        b(k * (0.99 + ((j + 0.5) * span) / 4), 0.62, front + 0.098, 0.055, 1.24, 0.06, wood)
      b(k * (0.99 + span / 2), 1.53, front + 0.102, span - 0.26, 0.79, 0.052, '#b2cbd1')
      b(k * (0.99 + span / 2), 1.53, front + 0.132, 0.062, 0.83, 0.027, wood)
      b(k * (w / 2 - 0.08), 1.48, front + 0.104, 0.13, 2.98, 0.19, wood)
      box(k * w * 0.24, 3.27, 0, w * 0.56, 0.18, d + 0.55, ink, detail, 0, 0, -k * 0.19)
    }
    b(0, 2.77, front, 2.02, 0.48, 0.17, wood)
    b(0, 3.02, 0, w + 0.16, 0.14, d + 0.22, wood)
    for (let i = -2; i <= 2; i++) b((i * w) / 6, 2.87, 0, 0.097, 0.13, d, wood)
    b(0, 2.92, front + 0.36, w + 0.3, 0.136, 0.83, ink)
    plaque(0, 2.77, front + 0.45, 3.43, 0.39, v.kind === 'gear' ? '古い船具店' : '七里漁協', tint)
    for (const side of [-1, 1])
      at(side * (w / 2 - 0.15), 0, -0.22, (-side * pi) / 2, () => {
        plaque(-0.52, 1.84, 0, 1.18, 0.37, v.kind === 'gear' ? '網・浮き' : '今日の便', tint)
        for (let j = 0; j < 3; j++)
          plaque(0.39 + j * 0.41, 1.49, 0.02, 0.28, 0.45, j % 2 ? '七里' : '港', j % 3 ? ink : blue)
        b(0.22, 1.06, 0.14, 1.69, 0.071, 0.29, wood)
      })
    if (v.kind === 'gear') {
      tube(0.97, 1.46, -2.86, 0.18, 0.28, '#9b7c4f', 0.28, 16, detail)
      tube(0.97, 1.64, -2.86, 0.029, 0.16, wood, 0.024, 8, detail)
      oval(0.97, 1.26, -2.86, 0.051, 0.085, 0.051, '#786445', detail)
      rod([0.97, 1.3, -2.86], [0.97, 0.91, -2.66], 0.016, rope, 0.015, detail, 6)
    }
    b(0, 2.6, -1.22, 0.37, 0.08, 0.37, wood)
    oval(0, 2.52, -1.22, 0.15, 0.058, 0.15, '#ffe3a1', lit)
    shelf(v)
  })
}
function bench(x, z, yaw) {
  at(x, 0, z, yaw, () => {
    for (const k of [-1, 1]) {
      b(k * 0.59, 0.215, 0, 0.12, 0.43, 0.37, ink)
      b(k * 0.59, 0.56, -0.18, 0.069, 0.65, 0.069, ink)
    }
    for (let i = -1; i <= 1; i++) b(0, 0.43, i * 0.132, 1.64, 0.073, 0.117, wood)
    b(0, 0.68, -0.19, 1.64, 0.15, 0.085, wood)
  })
}
function market(x, z) {
  at(x, 0, z, 0, () => {
    for (const x of [-1.65, 1.65]) for (const z of [-1.07, 1.07]) b(x, 1.18, z, 0.094, 2.36, 0.097, wood)
    for (let i = 0; i < 12; i++)
      box(-1.652 + i * 0.3, 2.39, 0, 0.31, 0.079, 2.55, i % 3 === 0 ? blue : sand, detail, 0.16)
    plaque(0, 2.23, 1.22, 1.19, 0.22, '朝市')
    b(0, 0.69, -0.44, 2.7, 0.125, 0.68, wood)
    for (const k of [-1, 1]) crate(k * 0.79, -0.46, 0.76, k < 0 ? blue : wood)
    crate(-1.28, 0.64, 0, red)
  })
}
function repair() {
  // Shallow working apron, away from both crossings and the sea postcard.
  at(-14, 0, 30, pi / 2, () => {
    for (const x of [-2.5, 2.5]) for (const z of [-1.5, 1.5]) b(x, 1.3, z, 0.12, 2.6, 0.13, wood)
    box(0, 2.66, 0, 5.4, 0.14, 3.61, ink, detail, 0.17)
    plaque(0, 2.43, 1.64, 2.27, 0.24, '舟修り')
    for (const k of [-1, 1]) {
      rod([k * 0.86, 0, -0.48], [k * 0.86, 0.65, 0.39], 0.082, wood, 0.072, detail, 6)
      rod([k * 0.86, 0, 0.53], [k * 0.86, 0.65, -0.42], 0.082, wood, 0.072, detail, 6)
    }
    for (let i = 0; i < 12; i++) {
      const a = (2 * pi * i) / 12,
        next = a + (2 * pi) / 12
      rod(
        [1.83 * cos(a), 0.77 + 0.16 * cos(a) ** 2, 0.5 * sin(a)],
        [1.83 * cos(next), 0.77 + 0.16 * cos(next) ** 2, 0.5 * sin(next)],
        0.052,
        red,
        0.051,
        detail,
        5,
      )
    }
    for (let j = 0; j < 6; j++)
      b(-0.87 + j * 0.334, 0.642, 0, 0.11, 0.09, 0.91 * (1 - 0.1 * Math.abs(j - 2.5)), wood)
    for (let i = 0; i < 8; i++) {
      rod([1.32 + i * 0.115, 2.34, -1.38], [1.17 + i * 0.16, 0.8, -1.22], 0.014, rope, 0.014, detail, 5)
      rod([1.23, 2.3 - i * 0.181, -1.33], [2.27, 2.23 - i * 0.173, -1.33], 0.015, rope, 0.014, detail, 5)
    }
  })
}
function signpost(x, z, yaw, title) {
  at(x, 0, z, yaw, () => {
    b(0, 0.92, 0, 0.16, 1.84, 0.19, wood)
    plaque(0, 1.67, 0.12, 1.72, 0.3, title)
  })
}
function harborLanding() {
  const { z, start, landing, end, half, y } = pier
  const rise = y - beachHeight(start)
  const length = start - landing
  box((start + landing) / 2, y - rise / 2 - 0.043, z, Math.hypot(length, rise) + 0.04, 0.08,
    half * 2, '#977354', detail, 0, 0, -Math.atan(rise / length))
  const span = landing - end
  for (let i = 0; i < 16; i++) {
    const x = end + ((i + 0.5) * span) / 16
    b(x, y - 0.048, z, span / 16 - 0.012, 0.096, half * 2, i % 3 ? '#aa855e' : '#926f54')
  }
  for (const side of [-1, 1]) {
    const railZ = z + side * (half - 0.06)
    b((end + landing) / 2, y + 0.75, railZ, span, 0.075, 0.08, wood)
    for (let i = 0; i < 5; i++) {
      const x = end + 0.13 + (i * (span - 0.26)) / 4
      b(x, y - 0.27, railZ, 0.155, 2.15, 0.155, wood)
      if (i === 0 || i === 4)
        b(x, y + 0.92, railZ, 0.18, 0.21, 0.18, '#ffd399', lit)
    }
  }
  b(end + 0.08, y + 0.75, z, 0.09, 0.075, half * 2, wood)
  // The red sail from the bridge view is still moored just beyond the deck.
  at(-44.2, -1.045, -27, pi / 2, () => {
    for (const k of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const u = i / 10,
          v = (i + 1) / 10
        const profile = (t) => 6.4 * t - 3.2
        const half = (t) => k * 0.62 * sin(pi * t) ** 0.68
        const a = [profile(u), 0.065, half(u) * 0.53],
          b = [profile(u), 0.49, half(u)]
        const c = [profile(v), 0.065, half(v) * 0.53],
          d = [profile(v), 0.49, half(v)]
        triangle(a, b, c, red, detail)
        triangle(b, d, c, red, detail)
        triangle([a[0], 0.49, 0], d, b, sand, detail)
        triangle([a[0], 0.49, 0], [c[0], 0.49, 0], d, sand, detail)
      }
    }
    tube(0.24, 2.24, 0, 0.042, 3.63, wood, 0.034, 8, detail)
    rod([0.23, 0.93, 0], [-2.13, 0.98, 0.08], 0.032, wood, 0.023, detail, 6)
    for (const k of [-1, 1]) {
      triangle([0.23, 3.96, 0], [0.13, 1.04, 0], [-2.04, 1.05, k * 0.11], fog, detail)
      triangle([0.22, 3.88, k * 0.008], [-0.77, 2.62, k * 0.05], [0.22, 2.62, k * 0.01], red, detail)
      triangle([0.21, 2.19, k * 0.014], [-1.19, 2.19, k * 0.07], [-1.49, 1.76, k * 0.09], red, detail)
      triangle([0.21, 2.19, k * 0.014], [-1.49, 1.76, k * 0.09], [0.2, 1.76, k * 0.02], red, detail)
    }
  })
}
export function buildHarborTown() {
  for (const v of harborVenues) house(v)
  b(14.15, 0.022, -2, 4.52, 0.034, 77, '#c8b9a2')
  // Both existing level crossings meet the same seawall promenade.
  for (const z of [-16, 16]) b(-1.07, 0.03, z, 24.6, 0.031, 4.03, '#c7b294')
  b(-13, 0.029, 4, 2.8, 0.035, 74, '#d7bd94')
  for (const z of [-30, -16, 5, 16, 32]) {
    signpost(
      z === 5 ? 11.8 : -12.5,
      z + (z === 5 ? 5 : 2.8),
      z === 5 ? -pi / 2 : pi / 2,
      z === 5 ? '港町・駅' : '灯台・白浜',
    )
    if (z !== -16 && z !== 16) bench(-15, z, pi / 2)
  }
  market(28.3, -11.5)
  market(29.5, -17.4)
  repair()
  harborLanding()
  b(-17.05, 0.016, pier.z, 7.9, 0.03, 1.15, '#c4aa8a', detail)
  box(-27.85, beachHeight(-27.85) + 0.012, pier.z, 13.77, 0.031, 1.15,
    '#c4aa8a', detail, 0, 0, Math.atan(0.056))
  signpost(-16.25, pier.z + 1.7, pi / 2, '旧桟橋　←')
  for (let i = 0; i < (smallDevice ? 7 : 11); i++) {
    const z = -28 + i * 5.7
    crate(27.3 + (i % 3) * 0.44, z, 0.03, i % 3 ? wood : blue)
  }
  for (const z of [-22, 6, 28])
    for (const dx of [-1, 1]) {
      tube(14.5 + dx * 0.9, 0.281, z, 0.09, 0.56, ink, 0.108, 8, detail)
      tube(14.5 + dx * 0.9, 0.55, z, 0.121, 0.053, sand, 0.119, 8, detail)
    }
}
