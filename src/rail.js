import { glazing } from './windows.js'
import * as T from 'three'
import { resident } from './people.js'
import {
  effects,
  box,
  plane,
  rod,
  tube,
  ring,
  wire,
  shade,
  at,
  collider,
  pi,
  cream,
  dark,
  iron,
  wood,
  lit,
  detail,
  solids,
  label,
  lamp,
  moving,
  action,
  painted,
  lettering,
} from './kit.js'
export const railX = 5.73
const paint = '#c62b38',
  stripe = '#9d212d',
  white = '#fff1d2',
  trim = '#e8bc77',
  metal = '#334153',
  rim = '#d4d3bf',
  glass = '#32516a'
const blueGlass = painted(
  'blue-glass',
  256,
  256,
  (c, w, h) => {
    const col = c.createLinearGradient(0, 0, 0, h)
    col.addColorStop(0, '#607d98')
    col.addColorStop(0.43, '#375770')
    col.addColorStop(1, '#283754')
    c.fillStyle = col
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#bcd3e12b'
    for (let x of [-49, -19, 155]) {
      c.beginPath()
      c.moveTo(x, 0)
      c.lineTo(x + 17, 0)
      c.lineTo(x + 133, 256)
      c.lineTo(x + 114, 256)
      c.fill()
    }
    c.fillStyle = '#d5f3ff49'
    c.fillRect(0, 13, w, 7)
    c.fillStyle = '#ffeece6b'
    c.fillRect(42, 37, 182, 4)
  },
  0.176,
  0.74,
)
const names = ['海岸通り', '桜川町', '花見坂', '七里海岸', '稲穂原']
const latin = ['KAIGAN-DORI', 'SAKURAGAWA', 'HANAMIZAKA', 'SHICHIRI', 'INAHOHARA']
const route = painted(
  'route',
  512,
  120,
  (c) => {
    c.fillStyle = '#222838'
    c.fillRect(0, 0, 512, 120)
    c.fillStyle = '#c03935'
    c.fillRect(9, 9, 125, 102)
    lettering(c, '普通', 72, 59, 49, white, 800, 'jp')
    lettering(c, '桜 川 町', 317, 46, 61, '#ffefa9', 800, 'jp')
    lettering(c, 'S A K U R A G A W A', 317, 96, 21, '#ffefa9')
  },
  0.48,
  1.45,
)
function cab() {
  box(0, 1.75, 0, 2.466, 2.47, 0.17, white)
  box(0, 0.989, 0.017, 2.49, 1.13, 0.191, paint)
  box(0, 1.461, 0.119, 2.474, 0.039, 0.022, trim)
  box(0, 0.56, 0.127, 2.45, 0.054, 0.022, stripe)
  for (const s of [-1, 1]) {
    const x = s * 0.831
    box(x, 2.1, 0.1, 0.754, 1.032, 0.064, metal)
    box(x, 2.12, 0.139, 0.691, 0.946, 0.026, glass)
    plane(x, 2.119, 0.159, 0.681, 0.927, blueGlass)
    box(x, 2.042, 0.162, 0.687, 0.03, 0.019, metal)
    rod([x - 0.21, 1.63, 0.19], [x + 0.088, 1.96, 0.19], 0.016, dark)
    rod([x - 0.045, 1.81, 0.19], [x + 0.22, 2.13, 0.19], 0.015, iron)
    tube(s * 1.213, 1.82, 0.002, 0.071, 2.16, white)
    tube(s * 1.213, 0.982, 0.018, 0.085, 1.11, paint)
    for (let i = 0; i < 2; i++) {
      const r = i ? 0.056 : 0.118,
        xx = x + s * i * 0.245
      tube(xx, 1.235, 0.159, r + 0.04, 0.115, metal, r + 0.04, 16, detail, pi / 2)
      ring(xx, 1.235, 0.222, r, 0.019, rim)
      tube(xx, 1.235, 0.232, r, 0.017, i ? '#fa6242' : '#ffefb6', r, 16, lit, pi / 2)
      if (!i) lamp(xx, 1.24, 0.285, 1.16)
    }
    box(x, 0.55, 0.146, 0.51, 0.125, 0.035, stripe)
    for (let i = 0; i < 7; i++) box(x - 0.2 + 0.066 * i, 0.55, 0.17, 0.025, 0.09, 0.016, metal, detail)
    rod([s * 0.47, 0.63, 0.185], [s * 0.47, 1.39, 0.185], 0.013, rim)
  }
  box(0, 1.56, 0.139, 0.84, 2.07, 0.026, metal)
  box(0, 1.56, 0.156, 0.756, 2.012, 0.022, paint)
  box(0, 2.064, 0.174, 0.72, 1.005, 0.015, metal)
  box(0, 2.064, 0.19, 0.631, 0.908, 0.018, glass)
  plane(0, 2.061, 0.207, 0.627, 0.897, blueGlass)
  box(0, 2.809, 0.129, 1.35, 0.344, 0.13, metal)
  plane(0, 2.809, 0.201, 1.302, 0.305, route)
  plane(-0.834, 0.883, 0.124, 0.44, 0.177, label('305', null, white, 2.4, { font: 'serif', size: 0.93 }))
  tube(0, 1.048, 0.242, 0.346, 0.083, trim, 0.346, 24, detail, pi / 2)
  const badge = painted(
    'badge',
    256,
    256,
    (c) => {
      c.fillStyle = '#fff5da'
      c.beginPath()
      c.arc(128, 128, 128, 0, 2 * pi)
      c.fill()
      c.lineWidth = 6
      c.strokeStyle = '#c54451'
      c.beginPath()
      c.arc(128, 128, 115, 0, 2 * pi)
      c.stroke()
      lettering(c, '✿', 128, 76, 90, '#e57491')
      lettering(c, 'さくら', 128, 143, 62, '#b92b44', 900, 'serif')
      lettering(c, 'SAKURA LINE', 128, 196, 19, '#803544')
    },
    0.2,
    0.7,
    true,
  )
  plane(0, 1.048, 0.287, 0.671, 0.671, badge)
  box(0, 0.354, 0.04, 2.24, 0.21, 0.277, metal)
  box(0, 0.225, 0.206, 0.37, 0.236, 0.47, iron)
  box(0, 0.259, 0.44, 0.59, 0.133, 0.135, metal)
  for (let i of [-1, 1]) rod([0.25 * i, 0.36, 0.259], [0.82 * i, 0.138, 0.263], 0.037, metal)
}
// Two panels slide clear of the doorway at the platform side. The same
// opening fraction drives the leaves visible from the aisle.
function panels(z, inside) {
  const leaves = [-1, 1].map((k) =>
    moving(() => {
      const p = z + k * 0.325
      const x = inside ? 1.209 : 1.355
      const face = inside ? -1 : 1
      box(x, 1.594, p, 0.041, 2.103, 0.65, inside ? '#e5dacf' : white)
      box(x + face * 0.025, 1.049, p, 0.019, 0.991, 0.65, inside ? '#c39265' : paint)
      box(x + face * 0.04, 1.42, p, 0.017, 0.055, 0.65, trim)
      box(x + face * 0.023, 2.042, p, 0.022, 0.948, 0.494, metal)
      if (!inside) plane(x + 0.04, 2.042, p, 0.44, 0.903, blueGlass, 0xffffff, pi / 2)
      else box(x - 0.041, 2.042, p, 0.02, 0.852, 0.425, glass)
      box(x + face * 0.039, 1.59, z + k * 0.016, 0.018, 2.083, 0.031, metal)
      box(x + face * 0.048, 1.523, p, 0.01, 0.033, 0.31, '#efbf4c')
    }),
  )
  effects.push((s) => {
    const open = s.rail.doors
    const d = 0.64 * open * open * (3 - 2 * open)
    leaves[0].position.z = -d
    leaves[1].position.z = d
  })
}
function coach(direction) {
  const entry = -3.264 * direction
  box(0, 0.414, 0, 2.38, 0.29, 9.94, metal)
  box(0, 0.55, 0, 2.49, 0.03, 9.965, '#97654a')
  box(-1.21, 0.734, 0, 0.069, 0.52, 9.965, paint)
  box(-0.89, 0.794, entry, 0.52, 0.32, 2.9, '#a4404e')
  box(-1.11, 1.145, entry, 0.124, 0.439, 2.9, '#ba5968')
  box(-1.132, 2.112, entry, 0.03, 1.061, 2.93, glass)
  box(-1.104, 2.687, entry, 0.032, 0.117, 2.9, trim)
  rod([-0.567, 0.529, entry - 0.48], [-0.567, 2.857, entry - 0.48], 0.028, rim)
  for (const v of [-0.62, 0.04, 0.7]) {
    rod([0.413, 2.868, entry + v], [0.413, 2.334, entry + v], 0.019, wood)
    ring(0.413, 2.251, entry + v, 0.092, 0.018, cream, detail, 0, pi / 2)
  }
  box(0, 2.945, 0, 2.47, 0.249, 9.94, white)
  box(0, 3.097, 0, 2.27, 0.25, 10.02, '#626779')
  for (let side of [-1, 1]) {
    tube(side * 1.105, 3.027, 0, 0.192, 10.03, '#626779', 0.192, 10, solids, pi / 2)
    box(side * 1.285, 2.951, 0, 0.046, 0.069, 10.045, '#3c4351')
    const panelsOnSide =
      side < 0
        ? [[-4.994, 4.994]]
        : [
            [-4.994, entry - 0.649],
            [entry + 0.649, 4.994],
          ]
    for (const [start, end] of panelsOnSide) {
      const mid = (start + end) * 0.5,
        len = end - start
      box(side * 1.22, 1.01, mid, 0.104, 1.022, len, paint)
      box(side * 1.22, 2.202, mid, 0.094, 1.323, len, white)
      box(side * 1.273, 1.427, mid, 0.017, 0.047, len, trim)
      box(side * 1.276, 1.531, mid, 0.023, 0.05, len, paint)
    }
    box(side * 1.276, 2.712, 0, 0.018, 0.087, 10, paint)
    for (let j = -4; j <= 4; j++) {
      let z = j * 1.088,
        door = Math.abs(j) === 3
      if (side > 0 && j === -3 * direction) {
        panels(z, false)
        for (const k of [-1, 1]) box(1.297, 1.58, z + 0.663 * k, 0.08, 2.16, 0.042, metal)
        box(1.229, 2.733, z, 0.136, 0.205, 1.414, white)
        box(1.332, 2.656, z, 0.044, 0.058, 1.345, metal)
        box(1.351, 0.508, z, 0.364, 0.127, 1.423, rim)
        box(1.518, 0.559, z, 0.055, 0.018, 1.332, '#ffc159', lit)
      } else if (door) {
        box(side * 1.295, 1.603, z, 0.049, 2.11, 1.36, metal)
        box(side * 1.322, 1.611, z, 0.026, 2.044, 1.29, white)
        box(side * 1.344, 1.032, z, 0.027, 0.959, 1.29, paint)
        box(side * 1.364, 1.411, z, 0.012, 0.048, 1.29, trim)
        for (let k of [-1, 1]) box(side * 1.342, 2.082, z + k * 0.309, 0.022, 0.923, 0.481, glass)
        box(side * 1.36, 1.587, z, 0.032, 2.085, 0.037, metal)
        box(side * 1.33, 0.503, z, 0.19, 0.075, 1.47, rim)
      } else {
        let w = Math.abs(j) === 2 || Math.abs(j) === 4 ? 0.778 : 0.998
        box(side * 1.28, 2.092, z, 0.035, 1.07, w, metal)
        box(side * 1.306, 2.092, z, 0.029, 0.978, w - 0.093, glass)
        plane(side * 1.326, 2.092, z, w - 0.093, 0.972, blueGlass, 0xffffff, (side * pi) / 2)
        box(side * 1.335, 2.226, z, 0.02, 0.042, w, metal)
        box(side * 1.319, 1.556, z, 0.073, 0.04, w, rim)
      }
    }
    at(1.31 * side, 0, 0, (side * pi) / 2, () =>
      plane(0, 1.021, 0, 0.65, 0.24, label('305', null, white, 2.4, { font: 'serif', size: 0.94 })),
    )
    for (let k of [-3.78, -2.65, 2.65, 3.78]) {
      tube(side * 0.87, 0.271, k, 0.284, 0.21, metal, 0.284, 14, solids, 0, 0, pi / 2)
      tube(side * 1.004, 0.271, k, 0.15, 0.094, iron, 0.15, 10, solids, 0, 0, pi / 2)
    }
    at(0, 0, side * 4.981, side === 1 ? 0 : pi, cab)
  }
  for (let j of [-2.6, 2.6]) {
    box(0, 3.288, j, 1.543, 0.246, 1.774, '#a4a6a6')
    for (let k = -4; k <= 4; k++) box(0, 3.417, j + k * 0.169, 1.22, 0.024, 0.066, iron, detail)
  }
  for (let s of [-1, 1]) {
    const x = s * 0.41
    rod([x, 3.21, -0.71], [x, 4.31, 0.53], 0.044, dark)
    rod([x, 4.31, 0.53], [x, 5.11, -0.36], 0.036, dark)
    rod([x, 3.21, 0.86], [x, 4.31, -1.21], 0.044, iron)
    rod([x, 4.31, -1.21], [x, 5.11, -0.36], 0.037, iron)
  }
  box(0, 5.119, -0.36, 1.9, 0.043, 0.16, dark)
  shade(0, 0, 4.38, 15, 0.128)
}
export function train() {
  const group = moving(() => {
    for (const dir of [-1, 1]) at(railX, 0, 5.21 * dir, 0, () => coach(dir))
    box(railX, 1.531, 0, 1.98, 2.178, 0.69, dark)
  })
  group.position.z = -2
  return group
}
export const stops = [-28, -2, 34]
export function railway() {
  box(railX, -0.055, 4, 3.96, 0.109, 87, '#867772')
  for (let i = -39; i <= 47; i++) {
    box(railX, 0.036, i, 2.55, 0.07, 0.245, wood, detail)
    for (let s of [-1, 1]) box(railX + s * 0.79, 0.075, i, 0.252, 0.046, 0.315, iron, detail)
  }
  for (let s of [-1, 1]) {
    box(railX + s * 0.79, 0.096, 4, 0.11, 0.055, 87, rim)
    box(railX + s * 0.79, 0.069, 4, 0.164, 0.055, 87, iron)
  }
  for (let z = -39; z <= 46; z += 14) {
    const x = 7.64
    tube(x, 3.41, z, 0.101, 6.82, iron, 0.069)
    box(5.99, 5.765, z, 3.95, 0.102, 0.106, iron)
    rod([x, 6.603, z], [4.19, 5.758, z], 0.038, dark)
    rod([railX, 5.119, z], [railX, 5.766, z], 0.032, dark)
    if (z < 45) {
      wire([railX, 5.135, z], [railX, 5.135, z + 14], 0.02, 0.02)
      wire([railX, 5.65, z], [railX, 5.65, z + 14], 0.31, 0.015)
      wire([x, 6.77, z], [x, 6.77, z + 14], 0.45, 0.021)
    }
  }
  for (const z of [-39.07, 46.05]) {
    for (let s of [-1, 1]) {
      box(railX + s * 0.73, 0.347, z, 0.145, 0.687, 0.168, metal)
      box(railX + s * 0.618, 0.681, z, 0.418, 0.229, 0.21, paint)
    }
    box(railX, 0.68, z, 1.969, 0.228, 0.176, cream)
    collider(railX, z, 2.02, 0.21)
  }
  for (let [a, b] of [
    [-39, -19],
    [-14, 10],
    [16, 45],
  ]) {
    for (let x of [3.56, 7.59]) {
      collider(x, (a + b) / 2, 0.14, b - a, 'rail fence')
      const center = stops.find((z) => z >= a && z <= b)
      const spans =
        x < 5
          ? [[a, b]]
          : [
              [a, center - 2.8],
              [center - 1.1, center + 1.1],
              [center + 2.8, b],
            ]
      for (const [start, end] of spans) {
        for (let i = 0; i <= Math.ceil((end - start) / 2); i++) {
          const z = start + ((end - start) * i) / Math.ceil((end - start) / 2)
          tube(x, 0.419, z, 0.051, 0.846, '#f9f6dc')
          tube(x, 0.791, z, 0.055, 0.055, '#e38c3b')
        }
        for (let y of [0.302, 0.714]) rod([x, y, start], [x, y, end], 0.035, '#f9f5eb')
      }
    }
  }
  const signals = [-16.5, 13].map((z) => {
    const lenses = [0, 1].map(() => new T.MeshBasicMaterial({ color: 0x501e2c, vertexColors: true }))
    effects.push((s) => {
      const active = s.rail.travel && Math.abs(s.rail.z - z) < 19.5
      lenses.forEach((m, i) =>
        m.color.set(active && Math.floor(s.t * 3) % 2 === i ? 0xff4226 : 0x522636),
      )
    })
    return lenses
  })
  for (let z of [-16.5, 13]) {
    for (let s of [-1, 1]) {
      let x = railX + s * 2.04
      at(x, 0, z - 2.86 * s, pi / 2, () => {
        collider(0, 0, 0.25, 0.25)
        for (let j = 0; j < 17; j++)
          tube(0, j * 0.218 + 0.11, 0, 0.084, 0.221, j % 2 ? '#ffc535' : '#272636')
        for (let dir of [-1, 1]) {
          for (let k = -3; k <= 3; k++) {
            box(
              k * 0.145,
              3.186 + k * 0.119 * dir,
              dir * 0.043,
              0.207,
              0.151,
              0.078,
              k % 2 ? '#202631' : '#ffbd34',
              solids,
              0,
              0,
              dir * 0.689,
            )
          }
          for (let f of [-1, 1]) {
            tube(f * 0.218, 2.41, 0.073 * dir, 0.195, 0.16, dark, 0.195, 12, detail, pi / 2)
            tube(
              f * 0.218,
              2.41,
              0.168 * dir,
              0.124,
              0.044,
              0xffffff,
              0.124,
              12,
              signals[z > 0 ? 1 : 0][f > 0 ? 1 : 0],
              pi / 2,
            )
          }
        }
      })
    }
  }
  for (let i = 0; i < 3; i++) platform(stops[i], ['海 岸 通 り', '桜 川 町', '花 見 坂'][i])
  let last = -1
  effects.push((s) => {
    const terminal = s.express ? s.trip.to : s.region || (s.rail.dir === 1 ? 2 : 0)
    if (last === terminal) return
    last = terminal
    const c = route.map.image.getContext('2d')
    c.fillStyle = '#222838'
    c.fillRect(135, 0, 377, 120)
    lettering(c, names[terminal], 319, 44, 60, '#ffefa9', 800, 'jp')
    lettering(c, latin[terminal], 319, 96, 24, '#ffefa9')
    route.map.needsUpdate = true
  })
}
function platform(z, name) {
  at(9.37, 0, z, -pi / 2, () => {
    box(0, 0.057, 0, 14, 0.112, 3.27, '#c8bda8')
    box(0, 0.122, 1.12, 13.86, 0.027, 0.269, '#ffd04b')
    box(0, 3.64, 0, 11.26, 0.176, 3.85, '#496473', solids, 0.063)
    for (let i = -2; i <= 2; i++) {
      let x = i * 2.56
      box(x, 1.81, -1.09, 0.141, 3.62, 0.146, '#447974')
      box(x, 3.416, 0, 0.143, 0.18, 3.74, white)
      rod([x, 2.26, -1.096], [x, 3.41, 1.129], 0.068, '#447974')
      collider(x, -1.09, 0.19, 0.19)
    }
    box(0, 3.27, 0.314, 9.97, 0.066, 0.119, '#fff5d9', lit)
    box(0, 2.47, 0.303, 4.09, 0.94, 0.127, '#26605b')
    plane(0, 2.52, 0.372, 3.99, 0.738, label(name, white, dark, 5.4, { size: 0.78 }))
    box(0, 2.119, 0.384, 4.03, 0.086, 0.032, '#d46761')
    for (let s of [-1, 1]) {
      box(s * 3.78, 0.552, -0.52, 2, 0.105, 0.57, wood)
      box(s * 3.78, 0.941, -0.8, 2, 0.436, 0.075, wood)
      for (let k of [-0.8, 0.8]) box(s * 3.78 + k, 0.35, -0.52, 0.087, 0.4, 0.47, iron)
      collider(s * 3.78, -0.52, 2, 0.63)
    }
    action(0, 0.66, 5.4, 'rail' + stops.indexOf(z), '乘坐樱川电车')
  })
}

function onboardScreen() {
  const display = painted('onboard', 768, 150, () => {}, 0.64, 1.04)
  const c = display.map.image.getContext('2d')
  let last = ''
  effects.push((s) => {
    if (s.mode !== 'ride') return
    const r = s.rail,
      station = s.express ? s.trip.to : r.travel ? r.i + r.dir : r.i
    const title = r.travel ? (r.timer < 3 ? 'まもなく' : 'つぎは') : '停車中'
    if (last === title + station) return
    last = title + station
    c.fillStyle = '#19222b'
    c.fillRect(0, 0, 768, 150)
    c.fillStyle = '#934046'
    c.fillRect(14, 14, 200, 122)
    lettering(c, title, 114, 74, 42, '#ffefcb', 800, 'jp')
    lettering(c, names[station], 481, 55, 76, '#fbd77b', 900, 'jp')
    lettering(c, 'S0' + (station + 1) + '    ' + latin[station], 481, 118, 27, '#c7e7cb')
    display.map.needsUpdate = true
  })
  return display
}

function passengers() {
  for (const [side, offset, style, coat, hair, specs] of [
    [-1, -3.44, 'short', '#405875', '#372737', true],
    [-1, 2.45, 'bob', '#ebad68', '#6c4237', false],
    [1, 3.71, 'bun', '#69978f', '#43344a', false],
  ]) {
    const actor = resident({
      offset,
      style,
      specs,
      hair,
      coat,
      passenger: true,
      size: 1,
      pants: '#384056',
      skin: '#ffceb0',
      rainColor: cream,
      trim: '#a63951',
      iris: '#614741',
    })
    actor.body.children[1].visible = false
    const state = {
      x: railX + side * 1.023,
      y: 0.987,
      yaw: (-pi / 2) * side,
      walk: 0,
      phase: 0,
      talk: -1,
      canopy: 0,
    }
    effects.push((s) => {
      actor.body.visible = s.mode === 'ride'
      if (!actor.body.visible) return
      state.z = s.rail.z + offset
      actor.pose(state, s)
    })
  }
}

function bench(side, z, len) {
  box(side * 1.263, 0.857, z, 0.126, 0.986, len, paint)
  box(side * 1.033, 0.733, z, 0.518, 0.291, len, '#793549')
  box(side * 1.221, 1.099, z, 0.154, 0.57, len, '#ae4558')
  const n = Math.max(1, Math.round(len / 0.5))
  for (let j = 0; j < n; j++) {
    const middle = z + len * ((j + 0.5) / n - 0.5)
    box(side * 0.993, 0.848, middle, 0.499, 0.083, len / n - 0.008, '#b04f62')
    box(side * 1.148, 1.116, middle, 0.042, 0.425, len / n - 0.008, '#bb5064')
  }
  for (const end of [-1, 1]) {
    const edge = z + end * (len * 0.5 - 0.032)
    rod([side * 0.769, 0.67, edge], [side * 0.769, 1.19, edge], 0.023, rim)
    rod([side * 0.769, 1.19, edge], [side * 1.173, 1.19, edge], 0.023, rim)
  }
}
// Build outside at(railX, ...). It bakes the track offset into vertices,
// but a swinging handle needs its vertices relative to the pivot on the bar.
function handrails() {
  const y = 2.654
  for (const side of [-1, 1]) {
    const x = railX + side * 0.714
    rod([x, y, -4.62], [x, y, 4.62], 0.035, rim)
    for (const z of [-4.56, -0.94, 0.94, 4.56]) rod([x, y, z], [x, 2.93, z], 0.022, rim)
    for (let i = -3; i <= 3; i++) {
      const z = i * 1.45
      rod([x, y, z - 0.028], [x, y, z + 0.028], 0.043, metal)
      const strap = moving(() => {
        rod([0, 0, 0], [0, -0.205, 0], 0.014, wood)
        ring(0, -0.289, 0, 0.082, 0.018, cream, detail, 0, pi / 2)
      })
      strap.position.set(x, y, z)
      effects.push((s) => {
        strap.rotation.z =
          !s.quietMotion && s.rail.travel ? 0.121 * Math.sin(s.t * 2.7 + z * 0.11) : 0
      })
    }
  }
}
export function cabin() {
  const info = onboardScreen()
  passengers()
  const car = moving(() => {
    at(railX, 0, 0, 0, () => {
      box(0, 0.432, 0, 2.58, 0.104, 9.89, '#916951')
      for (let j = -9; j <= 9; j++)
        box(0, 0.485, 0.502 * j, 2.49, 0.002, 0.49, j % 2 ? '#b98760' : '#b38363')
      for (const k of [-1, 1]) {
        box(k * 0.638, 0.488, 0, 0.027, 0.005, 9.73, trim)
        for (let j = -2; j <= 2; j++) {
          box(k * 0.424, 2.894, j * 1.801, 0.111, 0.056, 1.58, '#fff7db', lit)
          box(k * 0.72, 2.904, j * 1.801, 0.026, 0.057, 1.78, rim)
        }
      }
      box(0, 3.003, 0, 2.693, 0.146, 9.968, cream)
      box(0, 2.885, 0, 0.381, 0.061, 8.652, '#fff9d7', lit)
      for (let k of [-1, 1]) {
        box(0, 0.836, k * 4.918, 2.69, 0.986, 0.11, '#ecc898')
        box(0, 2.752, k * 4.918, 2.69, 0.472, 0.11, '#ecc898')
        for (const edge of [-1, 1]) {
          box(edge * 1.199, 1.906, k * 4.918, 0.28, 1.274, 0.136, wood)
          box(edge * 1.044, 1.906, k * 4.918, 0.046, 1.274, 0.147, rim)
        }
        for (let y of [1.319, 2.503]) box(0, y, k * 4.918, 2.42, 0.071, 0.154, metal)
        box(0, 1.183, k * 4.65, 2.34, 0.18, 0.473, metal)
        for (let i = -4; i <= 4; i++)
          box(i * 0.173, 1.286, k * 4.628, 0.086, 0.029, 0.083, i % 2 ? rim : paint)
        box(0, 2.719, k * 4.801, 1.562, 0.345, 0.104, metal)
        plane(0, 2.719, k * 4.746, 1.514, 0.297, info, 0xffffff, k > 0 ? pi : 0)
        if (k < 0) bench(k, 0, 9.66)
        else {
          bench(k, 0, 2.57)
          for (const dir of [-1, 1]) {
            bench(k, dir * 3.72, 2.201)
            const z = dir * 1.946
            panels(z, true)
            box(1.104, 0.495, z, 0.276, 0.019, 1.306, '#ffbe4d')
            for (const sign of [-1, 1]) {
              box(1.165, 1.538, z + sign * 0.676, 0.147, 2.11, 0.06, metal)
              rod([0.739, 0.51, z + sign * 0.756], [0.739, 2.65, z + sign * 0.756], 0.021, rim)
            }
            box(1.103, 2.699, z, 0.123, 0.289, 1.454, metal)
            plane(1.035, 2.699, z, 1.385, 0.264, info, 0xffffff, -pi / 2)
          }
        }
        box(k * 1.263, 2.728, 0, 0.146, 0.551, 9.908, cream)
        for (let y of [1.36, 2.439]) {
          if (k < 0) box(k * 1.233, y, 0, 0.126, 0.058, 9.898, metal)
          else
            for (const [z, len] of [
              [0, 2.56],
              [-3.73, 2.22],
              [3.73, 2.22],
            ])
              box(1.233, y, z, 0.126, 0.058, len, metal)
        }
        for (const z of [-3.62, 0, 3.62]) {
          const txt =
            z === 0
              ? '七里海岸   ━   桜川町   ━   稲穂原'
              : z < 0
                ? '春の桜川　さくら祭り'
                : 'はるマート　桜おむすび'
          plane(
            k * 1.181,
            2.691,
            z,
            1.69,
            0.285,
            label(txt, z === 0 ? '#216b6b' : z < 0 ? '#af425b' : '#db9b63', cream, 5.94, {
              size: 0.59,
              night: 0.82,
            }),
            0xffffff,
            (-k * pi) / 2,
          )
        }
        for (let j = 0; j < 4; j++)
          rod(
            [k * (0.836 + 0.072 * j), 2.51, -4.66],
            [k * (0.836 + 0.072 * j), 2.51, 4.66],
            0.014,
            rim,
            0.014,
            detail,
          )
        for (let j = -4; j <= 4; j++)
          rod([k * 0.814, 2.51, j], [k * 1.178, 2.51, j], 0.019, metal, 0.019, detail)
        for (let j of [-2.82, 2.91]) {
          box(k * 1.035, 2.651, j, 0.242, 0.254, 0.683, j < 0 ? '#764538' : '#3c606b')
          for (let f of [-1, 1]) box(k * 1.035, 2.651, j + 0.228 * f, 0.26, 0.268, 0.04, trim)
        }
        for (let i = -3; i <= 3; i++) {
          const z = i * 1.394 + 0.63
          if (k < 0 || Math.abs(Math.abs(z) - 1.946) > 0.673)
            box(k * 1.247, 1.884, z, 0.098, 1.137, 0.096, wood)
        }
      }
    })
    handrails()
  })
  glazing(car)
  car.visible = false
  return car
}
