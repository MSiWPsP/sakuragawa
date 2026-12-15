import { aobaGate, atAoba, shopHeight } from './aoba-walk.js'
import { cat } from './cats.js'
import { buildHillWalk, hillHeight } from './hanamizaka.js'
import { buildOldSeawall } from './old-seawall.js'
import { buildRiverWalk } from './riverwalk.js'
import { buildTrailBoard } from './trail-guides.js'
import { riverStone } from './water.js'
import {
  moving,
  effects,
  pi,
  TAU,
  cos,
  sin,
  rnd,
  pick,
  at,
  shade,
  box,
  plane,
  floor,
  lump,
  triangle,
  rod,
  ring,
  tube,
  oval,
  wire,
  lamp,
  glow,
  label,
  collider,
  action,
  cream,
  wood,
  red,
  dark,
  iron,
  lit,
  detail,
  solids,
} from './kit.js'
import { tree, bush, pine } from './nature.js'
import { lantern, roof } from './houses.js'
export const bridges = [-16.51, 11, 35]
const cinnabar = '#d94629',
  deep = '#692829',
  black = '#2e3541',
  gold = '#f6bd56'
function torii(x, z, s) {
  at(x, 0, z, 0, () => {
    for (let k of [-1, 1]) {
      let xx = k * 2.25 * s
      tube(xx, 2.459 * s, 0, 0.249 * s, 4.92 * s, cinnabar, 0.212 * s, 15)
      tube(xx, 0.481 * s, 0, 0.281 * s, 0.944 * s, black, 0.281 * s, 15)
      tube(xx, 4.632 * s, 0, 0.33 * s, 0.192 * s, deep, 0.33 * s, 15)
      tube(xx, 0.945 * s, 0, 0.283 * s, 0.068 * s, gold)
      shade(xx, 0, s * 2.3, s * 1.95)
      collider(xx, 0, 0.521 * s, 0.521 * s)
      box(k * 3.253 * s, 5.183 * s, 0, 1.632 * s, 0.27 * s, 0.734 * s, black, solids, 0, 0, k * 0.139)
      box(k * 3.238 * s, 5.012 * s, 0, 1.59 * s, 0.233 * s, 0.533 * s, cinnabar, solids, 0, 0, k * 0.139)
      wire([0, s * 3.778, 0.15], [xx, s * 3.742, 0.15], 0.44 * s, 0.042 * s, '#c48e4a')
      for (let i = 1; i < 4; i++) {
        let x = k * i * 0.56 * s,
          y = (3.255 + (i === 2 ? 0 : 0.125)) * s
        box(x, y, 0.156, 0.143 * s, 0.254 * s, 0.044, cream, detail, 0, 0, -0.47)
        box(x, y - 0.163 * s, 0.156, 0.147 * s, 0.244 * s, 0.044, cream, detail, 0, 0, 0.4)
      }
    }
    box(0, 4.991 * s, 0, 5.075 * s, 0.419 * s, 0.529 * s, cinnabar)
    box(0, 5.085 * s, 0, 5.063 * s, 0.254 * s, 0.745 * s, black)
    box(0, 4.023 * s, 0, 6.622 * s, 0.296 * s, 0.221 * s, cinnabar)
    box(0, 4.418 * s, 0.18, 0.778 * s, 1.058 * s, 0.173, deep)
    plane(
      0,
      4.404 * s,
      0.274,
      0.714 * s,
      0.997 * s,
      label('桜川', black, gold, 0.71, { vertical: true, border: true }),
    )
  })
}
function shrine() {
  at(35, 0, -8.11, 0, () => {
    floor(0, 0.011, 6.5, 15.32, 24.34, solids, '#b1b78a')
    box(0, 0.025, 11.36, 4.23, 0.04, 17.72, '#978b7d')
    for (let j = 0; j < 21; j++) {
      for (let k = -1; k < 2; k++)
        box(
          k * 1.36,
          0.049,
          j * 0.849 + 2.832,
          1.334,
          0.031,
          0.825,
          pick(['#ccc0b1', '#d7c7ac', '#beb6ad']),
          detail,
        )
    }
    torii(0, 15.46, 1.119)
    torii(0, 10.24, 0.822)
    for (let k of [-1, 1]) {
      for (let z of [5.276, 8.17, 12.19, 17.63]) {
        let x = 3.42 * k
        box(x, 0.202, z, 0.679, 0.41, 0.679, iron)
        tube(x, 0.841, z, 0.203, 1, '#888586', 0.146)
        box(x, 1.34, z, 0.863, 0.134, 0.862, black)
        box(x, 1.732, z, 0.557, 0.752, 0.567, '#ffd28a', lit)
        for (let i of [-1, 1])
          for (let j of [-1, 1]) box(x + i * 0.29, 1.729, z + j * 0.29, 0.061, 0.735, 0.062, deep)
        box(x, 2.159, z, 0.916, 0.141, 0.922, black)
        tube(x, 2.371, z, 0.651, 0.314, black, 0.103, 4, solids, 0, pi / 4)
        lamp(x, 1.76, z + 0.362, 2.722)
        glow(x, z, 5.03, 5.03, 0.084)
        collider(x, z, 0.74, 0.74)
        shade(x, z, 1.835, 1.966)
      }
      for (let i = 0; i < 4; i++) {
        tree(5.843 * k, 2.222 + i * 5.491, rnd(0.983, 1.27), i % 3 !== 0)
        bush(k * 4.918, 5.21 + i * 4.534, 1.399, 0, true)
      }
      for (let i = 0; i < 6; i++) pine(k * 8.05, -3.34 + i * 3.57, rnd(1.25, 2.101), true)
    }
    collider(0, 0.363, 9.39, 7.478, 'shrine')
    action(0, 4.969, 3.07, 'fortune', '摇铃求签')
    box(0, 0.442, 0, 10.03, 0.845, 7.724, '#6a605d')
    box(0, 2.332, 0, 8.535, 3.353, 6.084, cream)
    for (let i = -2; i <= 2; i++) {
      box(i * 2.106, 2.695, 3.051, 0.322, 3.933, 0.386, cinnabar)
      box(i * 2.106, 4.033, 3.129, 0.638, 0.304, 0.634, deep)
      box(i * 2.106, 1.152, 3.123, 0.391, 0.48, 0.398, gold)
    }
    for (let s of [-1, 1]) {
      for (let j = 0; j < 14; j++) box((0.219 + j * 0.278) * s, 2.26, 3.123, 0.076, 2.576, 0.104, wood)
      lantern(s * 2.981, 2.865, 3.726, 1.635, '桜')
      box(s * 1.137, 2.047, 3.26, 1.657, 2.282, 0.132, deep)
      ring(s * 0.258, 2.112, 3.369, 0.116, 0.025, gold)
    }
    box(0, 3.903, 3.422, 9.24, 0.488, 0.366, cinnabar)
    roof(10.683, 7.928, 4.091, 2.44, '#384a53', deep)
    for (let j = 0; j < 4; j++) box(0, 0.11 + j * 0.201, 4.942 - j * 0.32, 4.3, 0.217, 1.041, '#aaa096')
    tube(0, 3.308, 3.886, 0.183, 0.362, gold, 0.095)
    // The bell rope swings from its mounting when the visitor draws a fortune.
    box(0, 1.154, 4.69, 2.328, 0.775, 0.846, wood)
    for (let j = -5; j <= 5; j++) box(j * 0.2, 1.575, 4.69, 0.127, 0.095, 0.826, deep)
    plane(0, 1.19, 5.133, 1.238, 0.454, label('奉 納', wood, cream, 2.72, { font: 'serif' }))
    collider(0, 4.66, 4.3, 1.32)
  })
}
export function heightAt(x, z) {
  if (atAoba(x, z)) return shopHeight(x, z)
  if (z > 47.28) return hillHeight(x, z)
  if (x > -32 && x < -22 && bridges.some((b) => Math.abs(z - b) < 1.94))
    return 0.6 * (1 - ((x + 27) / 5) ** 2) + 0.039
  if (x > 7.72 && x < 11.02 && [-28, -2, 34].some((b) => Math.abs(z - b) < 7)) return 0.112
  if (x > 4.23 && x < 7.23) return 0.092
  return 0
}
function canal() {
  for (let z of bridges) {
    at(-27, 0, z, 0, () => {
      const y = (x) => 0.6 * (1 - (x / 5) ** 2)
      for (let i = -10; i < 10; i++) {
        let x = i * 0.5 + 0.25
        box(
          x,
          y(x) - 0.06,
          0,
          0.51,
          0.189,
          3.861,
          i % 2 ? '#994635' : '#ae5137',
          solids,
          0,
          0,
          Math.atan(-0.048 * x),
        )
        for (let k of [-1, 1]) {
          for (let h of [0.55, 1.02])
            rod(
              [x - 0.25, y(x - 0.25) + h, k * 1.813],
              [x + 0.25, y(x + 0.25) + h, k * 1.813],
              0.063,
              cinnabar,
            )
          if (i % 2 === 0) {
            box(x, y(x) + 0.55, k * 1.813, 0.135, 1.17, 0.136, cinnabar)
            tube(x, y(x) + 1.193, k * 1.813, 0.11, 0.143, black, 0.032)
          }
        }
      }
      for (let k of [-1, 1]) collider(0, 1.813 * k, 9.991, 0.157)
      action(0, 0, 2.47, 'river', '在桥上听水声')
    })
  }
  for (let x of [-31.13, -22.876]) {
    for (let [a, b] of [
      [-40, -18.4],
      [-14.66, 9.098],
      [12.88, 33.12],
      [36.873, 48],
    ]) {
      collider(x, (a + b) / 2, 0.227, b - a, 'canal')
      for (let i = a; i <= b; i += 1.829) box(x, 0.425, i, 0.122, 0.948, 0.116, '#665046')
      for (let y of [0.411, 0.828]) rod([x, y, a], [x, y, b], 0.039, '#6c5247')
      box(x, -0.494, (a + b) / 2, 0.396, 1.139, b - a, '#7a7371')
    }
    for (let z of [-35, -28, -21, -10, -2, 5, 16, 23, 30, 41]) {
      let tx = x + (x < -30 ? -1 : 1)
      tree(tx, z + 0.495, rnd(1.06, 1.351))
      bush(tx, z + 1.501, 1.119, 0, true)
      bush(tx, z - 0.868, 1.097)
    }
  }
  for (let x of [-28.946, -25.113]) {
    for (let j = 0; j < 12; j++) {
      const rx = x + rnd(-0.793, 0.793),
        rz = rnd(-38, 44)
      lump(rx, -1.118, rz, 0.552, 0.27, 0.559, '#677578')
      riverStone(rx, rz)
    }
  }
}
function shore() {
  for (let x = -47; x < 46; x += 2) {
    if (x > 3.5 && x < 7.7) continue
    box(x, 0.471, -40.267, 0.098, 1.082, 0.11, cream)
    if (x % 8 === -1) shade(x, -40.267, 0.664, 0.578)
  }
  for (let y of [0.334, 0.948]) {
    for (const [a, b] of [
      [-47, 3.56],
      [7.59, 45],
    ])
      box((a + b) / 2, y, -40.28, b - a, 0.059, 0.076, cream)
  }
  for (let x of [-35, -11, 17, 34]) {
    at(x, 0, -38.15, pi, () => {
      for (let j = 0; j < 4; j++) box(0, 0.504, j * 0.137 - 0.205, 2.377, 0.095, 0.121, wood)
      for (let j = 0; j < 3; j++) box(0, 0.735 + j * 0.163, -0.267, 2.377, 0.136, 0.095, wood)
      for (let k of [-1, 1]) box(k * 0.946, 0.233, 0, 0.142, 0.479, 0.565, dark)
      collider(0, 0, 2.422, 0.69)
      action(0, 0.942, 2.146, 'sea', '坐下看海')
    })
  }
  at(24, 0, -58, 0, () => {
    for (let j = 0; j < 25; j++)
      lump(
        cos(j * 2.399) * rnd(1, 6),
        -1,
        sin(j * 2.399) * rnd(1, 6),
        2.884,
        rnd(0.822, 2.386),
        2.725,
        '#737a7d',
      )
    tube(0, 4, 0, 2.464, 8, cream, 1.638, 20)
    tube(0, 4.164, 0, 2.207, 1.883, cinnabar, 1.929, 20)
    tube(0, 8, 0, 2.215, 0.327, black, 2.243, 20)
    tube(0, 9.139, 0, 1.377, 2.14, '#fff2ac', 1.388, 12, lit)
    tube(0, 10.746, 0, 1.812, 1.123, cinnabar, 0.166, 16)
    for (let i = 0; i < 12; i++) {
      let a = (TAU * i) / 12
      tube(cos(a) * 1.39, 9.139, sin(a) * 1.39, 0.087, 2.14, black)
    }
    lamp(0, 9.37, 1.46, 8.58)
  })
  for (let j = 0; j < 11; j++) {
    let x = rnd(-90, 105),
      z = rnd(-113, -61)
    if (x > -14 && x < 35) x -= 54
    const rotation = rnd(-0.73, 0.73)
    const sailboat = moving(() => {
      box(0, -0.886, 0, 6.116, 0.66, 1.938, cream)
      box(0, -0.775, 0, 6.245, 0.125, 1.991, pick([red, iron]))
      tube(0, 2.894, 0, 0.067, 7.51, wood)
      triangle([0.136, 0.227, 0], [2.743, 0.227, 0], [0.136, 6.725, 0], cream)
      triangle(
        [-2.92, 0.23, 0],
        [-0.192, 0.23, 0],
        [-0.192, 5.334, 0],
        pick([cream, '#fff7f7', '#fa9e63']),
      )
    })
    sailboat.rotation.y = rotation
    effects.push((s) => {
      sailboat.position.set(x + sin(s.t * 0.051 + j) * 3, 0.111 * sin(s.t * 1.41 + j * 5), z)
      sailboat.rotation.z = 0.033 * sin(s.t * 0.823 + j)
    })
  }
  for (let x of [-44, -31, -17, 14, 29, 41]) tree(x, -36.55, 1.122, x !== -17)
}
function bike(x, z, yaw) {
  at(x, 0, z, yaw, () => {
    shade(0, 0, 2.441, 0.742)
    collider(0, 0, 1.732, 0.404)
    for (let k of [-1, 1]) {
      ring(k * 0.588, 0.353, 0, 0.336, 0.036, '#272939')
      ring(k * 0.588, 0.353, 0, 0.305, 0.016, '#c1beb7')
      for (let j = 0; j < 9; j++)
        rod(
          [k * 0.588, 0.353, 0],
          [k * 0.588 + cos(j * 0.698) * 0.3, 0.353 + sin(j * 0.698) * 0.3, 0],
          0.0068,
          iron,
          0.0068,
          detail,
          4,
        )
    }
    for (let [a, b] of [
      [
        [-0.58, 0.35],
        [-0.24, 0.842],
      ],
      [
        [-0.58, 0.35],
        [-0.054, 0.337],
      ],
      [
        [-0.054, 0.337],
        [-0.262, 0.93],
      ],
      [
        [-0.054, 0.337],
        [0.427, 0.79],
      ],
      [
        [0.59, 0.349],
        [0.347, 1.064],
      ],
      [
        [-0.184, 0.65],
        [0.378, 0.963],
      ],
    ])
      rod([...a, 0], [...b, 0], 0.026, '#498b91')
    oval(-0.234, 0.96, 0, 0.174, 0.055, 0.104, '#783a28')
    rod([0.33, 1.047, -0.277], [0.33, 1.047, 0.277], 0.029, iron)
    box(0.674, 0.889, 0, 0.373, 0.298, 0.397, '#a57a53')
    for (let j = 0; j < 4; j++) box(0.674, 0.774 + j * 0.074, 0, 0.397, 0.029, 0.406, '#795338')
  })
}
function townEdge() {
  function wall(w) {
    box(0, 0.94, 0, w, 1.878, 0.41, '#baafa2')
    box(0, 1.925, 0, w + 0.19, 0.198, 0.538, '#54616c')
    box(0, 0.331, 0, w, 0.662, 0.495, '#8c8680')
    for (let j = -w / 2; j <= w / 2; j += 2.6) {
      box(j, 0.949, 0, 0.195, 1.892, 0.569, '#87857e', detail)
      if (sin(j * 6) > 0.11) bush(j, 0.672, 0.751 + 0.267 * sin(j))
    }
    for (let k = 0; k < 3; k++) box(0, 0.785 + k * 0.329, 0.211, w, 0.019, 0.016, '#948475', detail)
  }
  at(-44.08, 0, 3.59, pi / 2, () => wall(88.421))
  at(44.081, 0, 3.59, -pi / 2, () => wall(88.421))
  // The back gardens end at the railway cutting, leaving the south line open.
  for (const [a, b] of [
    [-44, aobaGate.x - aobaGate.w / 2],
    [aobaGate.x + aobaGate.w / 2, -5],
    [16, 44],
  ])
    at((a + b) / 2, 0, 47.842, pi, () => wall(b - a))
  for (const [a, b] of [
    [-5, 3.56],
    [7.59, 16],
  ]) {
    for (let i = 0; i <= 6; i++) {
      const x = a + ((b - a) * i) / 6
      box(x, 0.49, 47.86, 0.12, 1, 0.12, wood)
      bush(x, 48.64, 0.96, 0, i % 2 === 0)
    }
    for (const y of [0.38, 0.81]) box((a + b) / 2, y, 47.86, b - a, 0.12, 0.11, wood)
  }
  at(aobaGate.x, 0, 46.9, pi, () => {
    box(1.4, 1.03, 0, 0.12, 2.06, 0.14, wood)
    box(0, 1.91, 0.03, 2.98, 0.43, 0.12, '#32655b')
    plane(0, 1.91, 0.095, 2.82, 0.32, label('青葉村 歩道', '#32655b', cream, 8.8, { night: 0.94 }))
  })
  // Different depths of treetops soften the edge of town.
  for (let k of [-1, 1]) {
    for (let j = 0; j < 21; j++) {
      const z = -30 + j * 4.21
      lump(k * 58, 1.53, z, 12.012, rnd(4.27, 9.834), 9.118, pick(['#487568', '#5c825d', '#668e62']))
    }
  }
  for (let j = 0; j < 19; j++)
    if (Math.abs(j * 5.64 - 49 - 5.73) > 32)
      lump(
        j * 5.64 - 49,
        2.533,
        62,
        9.503,
        rnd(5.182, 11.83),
        12.292,
        pick(['#5e8063', '#4d7454', '#618461']),
      )
}
function lanternWalk() {
  // A line of paper lanterns along the river, and over the shopping lanes.
  for (let z of [-10, 1, 21, 29]) {
    for (let x of [-31.53, -22.47]) {
      tube(x, 2.331, z, 0.061, 4.724, deep)
      collider(x, z, 0.12, 0.12)
    }
    wire([-31.53, 4.694, z], [-22.47, 4.694, z], 0.637, 0.018)
    for (let j = 0; j < 9; j++) {
      let t = j / 10 + 0.1
      lantern(-31.53 + 9.06 * t, 4.422 - 0.637 * 4 * t * (1 - t), z, 0.84, j % 2 ? '' : '桜')
    }
  }
  for (let x of [-15.4, -13.873]) {
    for (let z of [7.816, 14.126]) {
      tube(x, 2.676, z, 0.058, 5.352, deep)
      tube(x, 5.338, z, 0.097, 0.148, gold, 0.054)
      collider(x, z, 0.124, 0.124)
    }
    wire([x, 5.263, 7.816], [x, 5.263, 14.126], 0.511, 0.017)
    for (let j = 0; j < 6; j++) {
      let t = (j + 1) / 7
      at(x, 4.982 - 0.511 * 4 * t * (1 - t), 7.816 + t * 6.31, pi / 2, () =>
        lantern(0, 0, 0, 0.846, j % 2 ? '' : '春'),
      )
    }
  }
  for (let z of [-9, 33]) {
    tube(7.64, 3.406, z, 0.064, 6.812, iron)
    wire([-3.58, 7.719, z], [7.64, 6.644, z], 0.478, 0.025)
    for (let j = 0; j < 10; j++) {
      const u = (j + 1) / 11
      lantern(
        -3.58 + 11.22 * u,
        7.441 - 1.075 * u - 0.478 * 4 * u * (1 - u),
        z,
        0.979,
        j % 2 ? '桜' : '',
      )
    }
  }
}
function post(x, z) {
  at(x, 0, z, 0, () => {
    action(0, 0, 1.55, 'postbox', '红邮筒 · 投递明信片')
    tube(0, 0.191, 0, 0.295, 0.365, dark)
    tube(0, 0.821, 0, 0.271, 1.123, '#df3527')
    tube(0, 1.375, 0, 0.315, 0.121, '#c2281f')
    oval(0, 1.427, 0, 0.297, 0.11, 0.298, red)
    box(0, 1.21, 0.27, 0.281, 0.075, 0.048, '#302226')
    plane(0, 0.91, 0.281, 0.264, 0.27, label('〒', null, cream, 1, { size: 0.9 }))
    plane(0, 0.638, 0.281, 0.258, 0.168, label('POST', cream, red, 1.54))
    collider(0, 0, 0.546, 0.546)
    shade(0, 0, 1.348, 1.373)
  })
}
export function places() {
  buildHillWalk()
  buildOldSeawall()
  buildRiverWalk()
  buildTrailBoard(0)
  shrine()
  canal()
  shore()
  lanternWalk()
  const rope = moving(() => {
    rod([0, 0, 0], [0, -1.928, 0.51], 0.054, '#eedbb2')
    for (let j = 0; j < 14; j++) tube(0, -j * 0.14, j * 0.037, 0.059, 0.06, j % 2 ? cinnabar : gold)
    tube(0, -2.037, 0.53, 0.045, 0.256, gold, 0.091)
  })
  rope.position.set(35, 3.43, -4.2)
  effects.push((s) => {
    const dt = s.t - s.fortuneTime
    rope.rotation.z = dt < 3 ? 0.465 * sin(dt * 11) * Math.exp(-1.88 * dt) : 0
  })
  bike(-5.569, 7.899, -0.18)
  bike(11.521, -3, pi / 2)
  bike(-12.875, 13.902, 0.21)
  post(-3.73, 7.48)
  post(11.764, 15.916)
  cat(-7.263, 7.88, 0.019, '#e09b4d')
  cat(10.87, -19.53, -0.31, '#53525a')
  at(-21.87, 0, 8.17, 0, () => {
    for (let x of [-0.51, 0.51]) {
      box(x, 0.432, 0, 0.064, 0.87, 0.761, wood)
      box(x * 0.56, 0.96, 0, 0.767, 0.08, 1.02, '#4d6974', solids, 0, 0, -x * 0.55)
    }
    box(0, 0.41, -0.385, 1.08, 0.81, 0.075, '#b98554')
    box(0, 0.849, 0, 1.096, 0.082, 0.823, wood)
    plane(0, 0.875, 0.484, 0.53, 0.145, label('ねこの家', cream, '#8f4743', 3.7))
    collider(0, 0, 1.08, 0.814, 'cat shelter')
  })
  cat(-21.87, 9.237, 1.57, '#f9dfb0')
  townEdge()
}
