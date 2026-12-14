import * as T from 'three'
import {
  at,
  local,
  collider,
  box,
  rod,
  plane,
  tube,
  oval,
  ring,
  pi,
  sin,
  cos,
  lit,
  detail,
  glowMat,
  label,
  painted,
  lettering,
  lamp,
  moving,
  effects,
  clamp,
} from './kit.js'
import { townRooms } from './town-rooms.js'
import { townVenues } from './town-days.js'
import { bunch, mug } from './decor.js'
import { resident } from './people.js'
const cream = '#fff2d5',
  oak = '#ab653b',
  wood = '#643933',
  gold = '#eba654',
  black = '#313537',
  jade = '#275853'
const glass = new T.MeshLambertMaterial({
  transparent: true,
  opacity: 0.105,
  vertexColors: true,
  depthWrite: false,
})
glass.userData.nocast = true
const warm = glowMat(0.42, 0.95)
warm.userData.nocast = true
const block = (x, y, z, w, h, d, col, m = warm) => box(x, y, z, w, h, d, col, m)
const sign = (x, y, z, w, h, str, bg = jade, ink = cream) =>
  plane(
    x,
    y,
    z,
    w,
    h,
    label(str, bg, ink, w / h, { font: 'serif', size: 0.62, light: 0.46, night: 0.98 }),
  )
function framed(x, y, z, w, h, material) {
  block(x, y, z, w + 0.084, h + 0.084, 0.057, wood)
  plane(x, y, z + 0.034, w, h, material)
}
function wallArt(alt) {
  return painted(
    'wall-art' + alt,
    720,
    426,
    (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, alt ? '#354572' : '#6abaca')
      g.addColorStop(1, alt ? '#eb94a3' : '#ffe6bc')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.fillStyle = alt ? '#fff7d1' : '#f5916b'
      c.beginPath()
      c.arc(530, 126, 72, 0, 7)
      c.fill()
      for (let i = 0; i < 3; i++) {
        c.fillStyle = ['#61749b', '#36657c', '#173e50'][i]
        c.beginPath()
        c.moveTo(0, h)
        for (let x = 0; x < w; x++)
          c.lineTo(
            x,
            i === 0
              ? Math.min(316, 88 + Math.max(0, Math.abs(x - 294) - 22) * 0.94)
              : 250 + i * 54 + 32 * sin(x * 0.012 + i * 4) + 16 * cos(0.032 * x),
          )
        c.lineTo(w, h)
        c.fill()
      }
      c.fillStyle = cream
      c.fill(new Path2D('M271 87L316 87 371 138 316 116 304 143 294 111 219 136Z'))
      c.fillStyle = '#ce4353'
      c.fillRect(29, 40, 34, 63)
      lettering(c, '春', 46, 71, 27, cream, 600, 'jp')
    },
    0.42,
    0.89,
  )
}
function pendant(x, z, h) {
  rod([x, 2.89, z], [x, h, z], 0.012, wood)
  tube(x, h, z, 0.228, 0.175, '#ad6230', 0.068, 16, warm)
  oval(x, h - 0.085, z, 0.122, 0.079, 0.122, '#fff1ab', lit)
  lamp(x, h - 0.16, z, 1.21)
}
function bucket(x, y, z, k, s = 0.9) {
  at(x, y, z, 0, () => {
    tube(0, 0.139 * s, 0, 0.1 * s, 0.278 * s, '#96adab', 0.134 * s, 10, warm)
    ring(0, 0.277 * s, 0, 0.134 * s, 0.009 * s, cream, detail, pi / 2)
    at(0, 0.205 * s, 0, 0, () => bunch(k, s))
  })
}
function fern(x, z, h) {
  at(x, 0, z, 0, () => {
    tube(0, 0.204, 0, 0.173, 0.408, '#cb8764', 0.246, 12, warm)
    tube(0, 0.403, 0, 0.211, 0.018, wood, 0.211, 10, warm)
    for (let i = 0; i < 14; i++) {
      let a = i * 2.4,
        dx = cos(a),
        dz = sin(a),
        y = h * (0.48 + i * 0.041)
      rod([0, 0.38, 0], [dx * 0.223, y, dz * 0.223], 0.01, jade)
      oval(dx * 0.31, y, dz * 0.31, 0.22, 0.098, 0.044, i % 2 ? '#69934e' : '#408457', warm, 0, -a, 0.44)
    }
  })
  collider(x, z, 0.45, 0.45)
}
function teapot(x, y, z) {
  at(x, y, z, 0, () => {
    oval(0, 0.109, 0, 0.15, 0.101, 0.15, jade, warm)
    tube(0, 0.195, 0, 0.097, 0.025, gold, 0.07, 16)
    oval(0, 0.223, 0, 0.026, 0.027, 0.026, wood)
    rod([0.1, 0.085, 0], [0.212, 0.196, 0], 0.038, jade, 0.023)
    ring(-0.14, 0.13, 0, 0.068, 0.016, wood)
  })
}
function brewer(x, y, z) {
  block(x, y + 0.27, z, 0.91, 0.54, 0.39, black)
  block(x, y + 0.413, z + 0.192, 0.94, 0.247, 0.227, '#b2bcb2')
  block(x, y + 0.04, z + 0.207, 0.94, 0.083, 0.33, '#abb9b4')
  for (let k of [-1, 1]) {
    const u = x + k * 0.225
    tube(u, y + 0.271, z + 0.249, 0.064, 0.076, wood)
    rod([u, y + 0.269, z + 0.255], [u + 0.108, y + 0.269, z + 0.449], 0.017, black)
    at(u, y + 0.085, z + 0.232, 0, mug)
    for (let i = -1; i < 2; i++)
      block(u + i * 0.072, y + 0.417, z + 0.309, 0.042, 0.037, 0.015, i ? black : gold)
    for (let i = 0; i < 3; i++) tube(u, y + 0.58 + i * 0.043, z, 0.057, 0.061, cream, 0.049, 12)
  }
}
function counter(r, back, flowers) {
  const z = back + 2.04,
    col = flowers ? '#61978a' : r.alt ? '#456f64' : '#894637'
  block(0, 0.495, z, 4.48, 0.97, 0.736, col)
  for (let j = -17; j <= 17; j++) block(j * 0.126, 0.503, z + 0.38, 0.022, 0.91, 0.025, wood)
  block(0, 1, z, 4.6, 0.089, 0.86, oak)
  block(0, 0.101, z + 0.373, 4.55, 0.166, 0.082, wood)
  collider(0, z, 4.6, 0.84)
  sign(0, 0.57, z + 0.405, 1.87, 0.399, r.jp, cream, col)
  block(1.09, 1.166, z, 0.34, 0.246, 0.229, black)
  sign(1.09, 1.194, z + 0.117, 0.31, 0.106, flowers ? '¥ 360' : '¥ 280', jade)
  block(0, 0.481, back + 0.4, 5.84, 0.946, 0.597, oak)
  collider(0, back + 1, 5.64, 2.16)
  for (let i = -2; i <= 2; i++) {
    block(i * 1.1, 0.45, back + 0.699, 1.06, 0.783, 0.042, col)
    block(i * 1.1, 0.769, back + 0.738, 0.226, 0.032, 0.042, gold)
  }
  framed(
    0,
    1.975,
    back + 0.112,
    2.598,
    1.06,
    painted(
      'house-menu' + r.id,
      836,
      340,
      (c, w, h) => {
        c.fillStyle = flowers ? '#30504d' : '#273d3d'
        c.fillRect(0, 0, w, h)
        c.strokeStyle = '#edc987'
        c.lineWidth = 5
        c.strokeRect(13, 13, w - 26, h - 26)
        lettering(c, r.jp, 418, 76, 59, cream, 800, 'serif')
        lettering(
          c,
          flowers ? 'ROSE   /   DAISY   /   AJISAI' : 'CAFFÈ LATTE    ·    MATCHA',
          418,
          150,
          27,
          '#eecc9a',
          700,
          'serif',
        )
        lettering(
          c,
          flowers ? '季節の花束　　¥ 360' : '本日の一杯　　¥ 280',
          418,
          222,
          42,
          cream,
          700,
          'jp',
        )
        lettering(c, 'SAKURAGAWA    ✿    SINCE 1986', 418, 289, 21, cream)
      },
      0.62,
      1.04,
    ),
  )
  for (let k of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const y = 1.4 + j * 0.445
      block(k * 2.089, y, back + 0.253, 1.36, 0.055, 0.355, wood)
      for (let i = 0; i < 5; i++) {
        const u = k * 2.089 + i * 0.244 - 0.488
        tube(
          u,
          y + 0.172,
          back + 0.25,
          0.09,
          0.27,
          [jade, cream, oak, '#cd6b59'][(i + j) % 4],
          0.09,
          9,
          warm,
        )
        tube(u, y + 0.31, back + 0.25, 0.094, 0.035, gold)
        block(u, y + 0.181, back + 0.34, 0.08, 0.093, 0.013, cream)
      }
    }
    pendant(k * 1.47, z, 2.263)
  }
  if (flowers) {
    for (let j = -2; j <= 2; j++) bucket(j * 0.82, 0.956, back + 0.358, (j + 2) % 3, 1.12)
    for (let j = 0; j < 3; j++) bucket(j * 0.35 - 1.93, 1.052, z, j, 0.83)
    block(1.61, 1.078, z, 0.527, 0.067, 0.423, cream)
  } else {
    brewer(1.57, 1.048, z - 0.14)
    for (let i = 0; i < 4; i++) at(-0.55 + i * 0.247, 1.052, z + 0.13, 0, () => mug(i % 2))
    block(-1.45, 1.081, z, 1.32, 0.071, 0.656, wood)
    block(-1.45, 1.349, z, 1.317, 0.521, 0.655, '#b2edff', glass)
    for (let k of [-1, 1])
      for (let l of [-1, 1]) block(-1.45 + k * 0.64, 1.368, z + 0.317 * l, 0.025, 0.541, 0.025, gold)
    for (let j = 0; j < 2; j++) {
      block(-1.45, 1.336 + j * 0.285, z, 1.33, 0.025, 0.67, cream)
      for (let i = -2; i <= 2; i++) {
        const u = -1.45 + i * 0.249,
          y = 1.175 + 0.236 * j
        tube(u, y, z + 0.08, 0.104, 0.126, i % 2 ? '#793e36' : '#e8a464', 0.104, 12, warm)
        tube(u, y + 0.059, z + 0.08, 0.106, 0.052, cream)
        oval(u, y + 0.12, z + 0.08, 0.034, 0.045, 0.033, '#c93338', warm)
      }
    }
    teapot(0.97, 0.969, back + 0.463)
  }
  const pos = local(0, 0.045, z - 0.77)
  const staff = resident({
    style: flowers ? 'bun' : 'short',
    specs: !flowers,
    hair: flowers ? '#754338' : '#332638',
    coat: cream,
    pants: '#323742',
    clerk: true,
    skin: '#ffd3aa',
    trim: col,
    iris: '#67413e',
    rainColor: cream,
    size: 1,
    offset: r.id,
  })
  const f = { x: pos.x, y: pos.y, z: pos.z, walk: 0, phase: 0, canopy: 0, yaw: r.yaw, talk: -1 }
  effects.push((s) => {
    staff.body.visible = Math.hypot(s.x - r.cx, s.z - r.z) < 17
    if (!staff.body.visible) return
    f.since = r.served ?? -10
    f.talk = f.since + 2
    staff.pose(f, s)
  })
}
function cafe(r, back) {
  counter(r, back, false)
  for (const k of [-1, 1]) {
    block(k * 2.56, 0.24, 1.24, 0.78, 0.48, 3.398, wood)
    block(k * 2.52, 0.47, 1.24, 0.78, 0.139, 3.398, r.alt ? jade : '#ac4d39')
    block(k * 2.94, 0.869, 1.24, 0.161, 0.832, 3.398, r.alt ? jade : '#ac4d39')
    collider(k * 2.55, 1.24, 0.887, 3.421)
    for (let i = 0; i < 2; i++) {
      const x = 1.66 * k,
        z = i * 1.8 + 0.336
      const seat = local(2.48 * k, 0, z)
      r.seats.push({ x: seat.x, z: seat.z, yaw: r.yaw + k * 1.994 })
      block(x, 0.712, z, 0.858, 0.073, 1.13, oak)
      tube(x, 0.356, z, 0.067, 0.712, black)
      tube(x, 0.061, z, 0.292, 0.052, black)
      collider(x, z, 0.86, 1.14)
      at(x, 0.75, z, 0, () => mug(r.alt))
      bucket(x, 0.751, z + 0.416, 0, 0.36)
      pendant(x, z, 2.363)
    }
  }
}
function florist(r, back) {
  counter(r, back, true)
  for (const k of [-1, 1]) {
    for (let n = 0; n < 3; n++) {
      const x = k * (1.62 + n * 0.48),
        h = 0.32 + n * 0.354
      block(x, h * 0.5, 0.93, 0.492, h, 3.85, '#9e6b50')
      for (let i = 0; i < 7; i++)
        bucket(
          x,
          h,
          -0.61 + i * 0.52,
          (n + Math.floor(i / 3) + (k + 1)) % 3,
          0.94 + 0.17 * cos(i * 2.31),
        )
      block(x - 0.24 * k, h - 0.102, 0.93, 0.038, 0.124, 3.83, cream)
    }
    collider(k * 2.14, 0.93, 1.53, 3.85)
    for (let i = 0; i < 3; i++) {
      const z = 0.2 + i * 1.16
      rod([k * 1.61, 2.91, z], [k * 1.61, 2.132, z], 0.011, wood)
      bucket(k * 1.61, 1.939, z, i, 0.76)
    }
  }
}
function residence(r, back) {
  block(0, 0.054, 0, 5.96, 0.09, 5.92, '#525b40')
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      block(i * 1.98, 0.1, j * 1.96, 1.925, 0.014, 1.892, (i + j) % 2 ? '#c5b976' : '#ddcb95')
      for (let f = -9; f < 10; f++)
        block(i * 1.98, 0.108, j * 1.96 + f * 0.097, 1.912, 0.002, 0.006, '#b3a568')
    }
  const teal = r.alt ? '#366661' : '#a34834'
  for (let k of [-1, 1]) {
    block(k * 2.1, 1.469, back + 0.266, 1.71, 2.74, 0.19, cream)
    for (let i = -4; i <= 4; i++)
      block(k * 2.1 + 0.189 * i, 1.49, back + 0.369, 0.025, 2.759, 0.022, oak)
    for (let i = 0; i < 8; i++) block(k * 2.1, 0.25 + i * 0.365, back + 0.387, 1.742, 0.025, 0.02, oak)
    block(k * 1.247, 1.455, back + 0.39, 0.128, 2.79, 0.146, wood)
    block(k * 0.49, 0.235, 0.035, 0.124, 0.339, 0.124, wood)
    block(k * 0.49, 0.235, 1, 0.124, 0.339, 0.124, wood)
    block(k * 1.225, 0.164, 0.49, 0.746, 0.128, 0.811, teal)
    const seat = local(1.225 * k, 0, 0.49)
    r.seats.push({ x: seat.x, z: seat.z, yaw: r.yaw + k * 1.047 })
    block(k * 1.225, 0.232, 0.49, 0.707, 0.034, 0.769, r.alt ? '#5e9692' : '#cc7353')
    pendant(k * 1.81, -1.446, 2.34)
  }
  framed(0, 1.768, back + 0.135, 2.099, 1.289, wallArt(r.alt))
  block(0, 0.351, back + 0.54, 2.365, 0.614, 0.872, wood)
  block(0, 0.689, back + 0.54, 2.451, 0.065, 0.938, oak)
  collider(0, back + 0.54, 2.48, 0.94)
  block(0, 0.409, 0.51, 1.597, 0.1, 1.249, oak)
  block(0, 0.464, 0.51, 0.54, 0.009, 1.239, teal)
  collider(0, 0.51, 1.56, 1.228)
  teapot(0.033, 0.47, 0.592)
  for (let k of [-1, 1]) {
    tube(0.38 * k, 0.511, 0.581, 0.068, 0.096, cream, 0.083, 13)
    tube(0.38 * k, 0.562, 0.581, 0.073, 0.003, jade)
  }
  tube(0.64, 0.886, back + 0.63, 0.134, 0.315, teal, 0.116, 14, warm)
  for (let j = 0; j < 3; j++) {
    const plant = moving(() => at(0.64, 0.959, back + 0.63, 0, () => bunch(j, 1.41)))
    effects.push((s) => (plant.visible = s.pocket['vase' + r.id] === j))
  }
  block(-0.57, 0.932, back + 0.611, 0.747, 0.406, 0.388, '#ae6239')
  block(-0.57, 0.937, back + 0.812, 0.685, 0.342, 0.019, black)
  for (let j = 0; j < 9; j++) block(-0.73, 0.811 + j * 0.03, back + 0.83, 0.324, 0.012, 0.02, gold)
  sign(-0.396, 0.999, back + 0.83, 0.246, 0.08, 'FM  76.5', cream, black)
  for (let j = 0; j < 2; j++) oval(-0.459 + j * 0.114, 0.871, back + 0.842, 0.045, 0.044, 0.017, cream)
  fern(-2.45, back + 1.074, 1.56)
  block(2.645, 0.987, 0.087, 0.589, 1.897, 3.07, wood)
  collider(2.645, 0.087, 0.589, 3.07)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 24; i++) {
      const h = 0.221 + 0.066 * cos(i * 11 + j)
      block(
        2.428,
        0.132 + j * 0.36 + h / 2,
        i * 0.117 - 1.256,
        0.212,
        h,
        0.104,
        [teal, gold, cream, oak, jade][(j * 2 + i) % 5],
      )
    }
  for (let j = 0; j < 3; j++)
    block(-2.54, 0.244 + j * 0.24, 0.149, 1.023, 0.223, 1.875, [cream, teal, cream][j])
  collider(-2.54, 0.149, 1.046, 1.89)
}
function postalRoom(back) {
  const red = '#9f3937'
  // Stamps, sorting slots and the ruby safelight mark the two halves of the room.
  block(-1.38, 0.51, back + 1.26, 2.66, 1.02, 0.688, oak)
  block(-1.38, 1.05, back + 1.26, 2.81, 0.096, 0.814, wood)
  collider(-1.38, back + 1.26, 2.7, 0.72)
  for (let i = 0; i < 5; i++) {
    block(-2.19 + i * 0.4, 1.17, back + 1.25, 0.29, 0.033, 0.23, i % 2 ? '#df946e' : cream)
    block(-2.19 + i * 0.4, 1.24, back + 0.34, 0.29, 0.36, 0.12, '#c7775a')
  }
  sign(-1.34, 1.91, back + 0.14, 1.92, 0.28, '切手・はがき', red)
  block(1.37, 0.45, back + 0.75, 2.62, 0.89, 0.72, '#59454c')
  collider(1.37, back + 0.75, 2.62, 0.73)
  for (const x of [0.54, 1.24, 1.94]) {
    block(x, 0.914, back + 0.75, 0.54, 0.088, 0.43, '#353442')
    block(x, 0.959, back + 0.75, 0.43, 0.014, 0.32, '#b28b76')
  }
  sign(1.26, 2.16, back + 0.14, 1.96, 0.24, '暗室 · PHOTO', '#522b36')
  bulb(1.37, 1.81, back + 0.47)
  for (let i = 0; i < 4; i++) {
    const x = 0.42 + i * 0.54
    block(x, 1.49, back + 0.29, 0.34, 0.244, 0.015, i % 2 ? '#c79b86' : '#b1b4bc')
    block(x, 1.626, back + 0.314, 0.043, 0.092, 0.038, oak)
  }
  rod([0.13, 1.66, back + 0.28], [2.45, 1.66, back + 0.28], 0.012, '#7d6d62')
}
function bulb(x, y, z) {
  tube(x, y + 0.17, z, 0.106, 0.22, wood)
  oval(x, y, z, 0.122, 0.082, 0.122, '#ed5f5f', lit)
}
export function buildRoom(r, w, d, yaw, h, col) {
  const front = d / 2,
    back = -front,
    home = r.kind === 'home',
    flowers = r.kind === 'florist'
  Object.assign(r, {
    seats: [],
    w,
    d,
    yaw,
    // Keep new door landings between street trees and the shopfront.
    x:
      r.cx +
      sin(yaw) *
        (front +
          (r.cx === 16.89 ? 2.164 : r.kind === 'school' ? 1.85 : townRooms[r.kind] ? 1.27 : 3.326)),
    pitch: 0.031,
  })
  const accent =
    townVenues[r.kind]?.accent ??
    (r.kind === 'post'
      ? '#913e41'
      : home
        ? '#384f66'
        : flowers
          ? '#4d7961'
          : r.alt
            ? '#336562'
            : '#8e3c31')
  if (h > 3.4) box(0, (h + 2.96) / 2, 0, w, h - 2.96, d, col)
  block(0, 2.865, 0, w, 0.134, d, '#fae2b9')
  for (let i = -2; i <= 2; i++) block(0, 2.766, i * 1.341, w, 0.158, 0.135, wood)
  block(0, 1.47, back + 0.05, w, 2.94, 0.116, cream)
  collider(0, back + 0.05, w, 0.116)
  for (let k of [-1, 1]) {
    block(k * (w / 2 - 0.056), 1.475, 0, 0.128, 2.95, d, cream)
    collider(k * (w / 2 - 0.056), 0, 0.128, d)
    const span = w * 0.5 - 1.031,
      x = k * (1.031 + span * 0.5)
    collider(x, front, span, 0.129)
    block(x, 0.36, front, span, 0.72, 0.148, accent)
    block(x, 1.523, front, span, 1.688, 0.022, '#aff2ff', glass)
    for (let i = -2; i <= 2; i++) block(x + (i * span) / 4, 1.484, front, 0.055, 1.865, 0.139, wood)
    for (let y of [0.7, 2.065, 2.304]) block(x, y, front, span, 0.063, 0.158, wood)
    block(k * 1.043, 1.172, front, 0.122, 2.342, 0.21, wood)
    for (let j = 0; j < 5; j++)
      block(k * (w / 2 - 0.144), 1.373, 2.94 - j * 1.48, 0.138, 2.746, 0.135, wood)
    if (!home)
      at(k * (w / 2 - 0.151), 0, 1.221, (-k * pi) / 2, () =>
        framed(0, 1.728, 0, 1.354, 0.803, wallArt(k === 1)),
      )
  }
  block(0, 2.56, front, w, 0.55, 0.201, accent)
  sign(0, 2.544, front + 0.114, 3.416, 0.423, r.jp, accent)
  block(0, 0.064, front, 2.14, 0.053, 0.437, wood)
  for (let i = 0; i < 30; i++)
    block(
      0,
      0.028,
      back + ((i + 0.5) * d) / 30,
      w,
      0.046,
      d / 30 - 0.008,
      ['#a26946', '#b3764f', '#bc8051', '#996345'][i % 4],
    )
  const doors = [-1, 1].map((k) =>
    moving(() => {
      const x = k * 0.505
      block(x, 1.17, front + 0.137, 0.996, 2.26, 0.026, '#91c9cd', glass)
      for (let i of [-1, 1]) block(x + i * 0.477, 1.17, front + 0.143, 0.056, 2.273, 0.076, wood)
      for (let y of [0.093, 0.518, 2.087, 2.28]) block(x, y, front + 0.141, 0.968, 0.061, 0.079, wood)
      for (let i = -3; i <= 3; i++) block(x + i * 0.125, 0.306, front + 0.14, 0.032, 0.4, 0.045, oak)
      block(k * 0.128, 1.14, front + 0.224, 0.036, 0.381, 0.051, gold)
      if (k === 1) sign(x, 1.52, front + 0.163, 0.478, 0.203, home ? 'ようこそ' : 'OPEN', accent)
    }),
  )
  const decor = moving(() => {
    if (townRooms[r.kind]) townRooms[r.kind](r, back, { block, sign, pendant, framed, wallArt })
    else if (home) residence(r, back)
    else if (flowers) florist(r, back)
    else if (r.kind === 'post') postalRoom(back)
    else cafe(r, back)
    fern(2.47, front - 0.613, 1.52)
    pendant(0, front - 1.24, 2.434)
  })
  const door = local(0, 0, front)
  effects.push((s) => {
    const proximity = (a) => Math.max(Math.abs(a.x - door.x), Math.abs(a.z - door.z) * 1.36)
    let dist = proximity(s)
    for (const a of s.visitors || []) dist = Math.min(dist, proximity(a))
    r.open = clamp((2.17 - dist) * 1.34, 0, 1)
    doors[0].position.z = r.open * sin(yaw)
    doors[1].position.z = -r.open * sin(yaw)
    decor.visible = Math.hypot(s.x - r.cx, s.z - r.z) < 19
  })
}
