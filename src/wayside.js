import { aobaGate } from './aoba-walk.js'
import * as T from 'three'
import { coastRadius, islands, lighthouse } from './bay.js'
import { buildHarborTown } from './harbor-town.js'
import { buildInahoTown } from './inaho-town.js'
import { buildTrailBoard } from './trail-guides.js'
import { bankDistance, riverCenter, riverWidth } from './route-landform.js'
import {
  triangle,
  ring,
  box,
  tube,
  plane,
  stamp,
  rod,
  at,
  detail,
  solids,
  lit,
  glowMat,
  pi,
  cos,
  sin,
  label,
  moving,
  clamp,
  smallDevice,
  wire,
} from './kit.js'
import { X, Y, Z, heading, lines, onBridge } from './express.js'

const red = '#c84932',
  cream = '#fff1d2',
  steel = '#455563',
  wood = '#603d36',
  white = '#f9f6dc'
const stone = new T.DodecahedronGeometry(1, 0)
const leaves = new T.IcosahedronGeometry(1, 0)
const round = new T.SphereGeometry(1, 10, 7)
const glow = glowMat(0.65, 1.8)
const terrain = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
})
const grain = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
})
const time = { value: 0 }
grain.onBeforeCompile = (shader) => {
  shader.uniforms.travelTime = time
  shader.vertexShader =
    'uniform float travelTime;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
 #include <begin_vertex>
 float phase=instanceMatrix[3].x*.68+instanceMatrix[3].z*.27+travelTime*2.;
 transformed.x+=position.y*(.13*sin(phase)+.06*sin(phase*2.3));
 `,
    )
}
export const animateGrass = (t) => (time.value = t)
function seed(n) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296
}
function tuft(x, y, z, r, c) {
  stamp(leaves, x, y, z, r, r * 0.77, r, c, detail, 0, x, 0.1 * sin(z))
}
function tree(x, y, z, h, pink = false) {
  rod([x, y, z], [x + 0.24, y + h * 0.75, z], h * 0.044, '#5f4037', h * 0.018, detail, 6)
  for (let j = 0; j < 8; j++) {
    const a = j * 2.4 + x,
      r = h * (0.25 - 0.027 * j),
      u = x + r * cos(a),
      v = z + r * sin(a),
      b = y + h * (0.5 + j * 0.058)
    if (j < 4) rod([x, y + 0.31 * h, z], [u, b, v], 0.089, wood, 0.04, detail, 5)
    tuft(
      u,
      b,
      v,
      h * (0.197 + 0.046 * cos(a)),
      (pink
        ? ['#c56887', '#ee91af', '#ffbfca', '#ffd9dd']
        : ['#255955', '#4c803f', '#75a442', '#a3bf51'])[Math.floor(j / 2)],
    )
  }
}
function cottage(x, z, yaw, random, h = 4.8) {
  const roof = ['#385065', '#655267', '#385a60', '#a34f3d'][Math.floor(random() * 4)]
  const wall = ['#f7dab0', '#d8e4e2', '#d5b688'][Math.floor(random() * 3)]
  at(x, 0, z, yaw, () => {
    box(0, h / 2, 0, 6.2, h, 6.9, wall, solids, 0, 0, 0, 0.31)
    for (const k of [-1, 1]) {
      box(0, h + 0.45, k * 1.88, 7.3, 0.25, 4.1, roof, solids, 0.31 * k)
      for (let j = -9; j <= 9; j++)
        box(j * 0.38, h + 0.578, k * 1.88, 0.047, 0.063, 4.1, '#59616a', detail, 0.31 * k)
      box(3.06 * k, h * 0.5, 3.44, 0.16, h, 0.16, wood)
      for (let i = 0; i < (h > 4 ? 2 : 1); i++) {
        box(k * 1.87, 1.38 + i * 2.19, 3.47, 1.64, 1.38, 0.12, wood)
        box(
          k * 1.87,
          1.38 + i * 2.19,
          3.55,
          1.5,
          1.26,
          0.04,
          random() > 0.51 ? '#ffe6a0' : '#557287',
          random() > 0.65 ? lit : detail,
        )
        box(k * 1.87, 1.38 + i * 2.19, 3.58, 0.05, 1.3, 0.06, wood)
      }
    }
    box(0, h + 1.12, 0, 7.46, 0.22, 0.24, roof)
    box(0, 1.08, 3.5, 1.54, 2.16, 0.18, wood)
    for (let i = -3; i <= 3; i++) box(i * 0.18, 1.39, 3.61, 0.132, 1.13, 0.02, '#d2c4a3')
    box(0, 2.34, 3.84, 6.77, 0.145, 1.23, roof, detail, 0.17)
    box(0, 0.24, 4.38, 6.7, 0.48, 0.18, '#887d70')
    if (h > 4) {
      box(0, 2.61, 3.89, 5.7, 0.14, 1.08, '#5b5252')
      box(0, 3.49, 4.37, 5.67, 0.068, 0.056, steel)
      for (let i = -8; i <= 8; i++) box(i * 0.34, 3.027, 4.37, 0.032, 0.925, 0.03, steel, detail)
      for (let i = -2; i <= 2; i++)
        box(
          i * 0.78,
          3.16,
          4.42,
          0.58,
          0.81,
          0.07,
          [cream, '#6396ba', '#ffac91'][(i + 3) % 3],
          detail,
          0,
          0,
          sin(i) * 0.06,
        )
    }
  })
}
function beacon(x, z, h) {
  for (let i = 0; i < 4; i++)
    tube(x, (h * (i + 0.5)) / 4, z, 2.04 - i * 0.21, h / 4, i % 2 ? white : red, 1.83 - i * 0.21, 18)
  tube(x, h, z, 2.09, 0.35, steel, 2.09, 18)
  tube(x, h + 1.12, z, 1.29, 2.01, '#ffcd74', 1.29, 16, glow)
  for (let j = 0; j < 12; j++) {
    let a = (j * pi) / 6
    box(x + 1.31 * cos(a), h + 1.12, z + 1.31 * sin(a), 0.089, 2.04, 0.089, steel)
    box(x + 1.91 * cos(a), h + 0.48, z + 1.91 * sin(a), 0.065, 0.87, 0.065, white)
  }
  tube(x, h + 2.72, z, 1.86, 1.28, red, 0.166, 16)
  tube(x, h + 3.86, z, 0.061, 1.42, steel)
  box(x, 1.17, z + 2, 1.02, 2.34, 0.12, steel)
}
function gate(x, z, yaw) {
  at(x, 0, z, yaw, () => {
    for (const k of [-1, 1]) {
      tube(2.36 * k, 2.94, 0, 0.23, 5.88, red, 0.198, 10)
      tube(2.36 * k, 0.39, 0, 0.254, 0.78, steel)
    }
    box(0, 4.52, 0, 6.23, 0.24, 0.27, red)
    box(0, 5.59, 0, 7.36, 0.42, 0.53, red)
    box(0, 5.935, 0, 7.82, 0.27, 0.67, steel)
    box(0, 5.04, 0, 0.52, 1.12, 0.34, '#ae752f')
  })
}
function station(line, rotors) {
  const i = lines[line]
  buildTrailBoard(line)
  box(9.55, 0.058, 0, 3.93, 0.14, 22, '#d5c6b0')
  box(7.96, 0.141, 0, 0.31, 0.033, 22, '#ffb533')
  box(9.67, 3.71, 0, 4.7, 0.185, 21.4, steel, solids, 0, 0, -0.08)
  for (let n = -2; n <= 2; n++) {
    box(10.91, 1.89, n * 5, 0.17, 3.72, 0.175, '#37796e')
    box(9.62, 3.47, n * 5, 4, 0.14, 0.18, white)
    rod([10.91, 2.06, n * 5], [9.17, 3.47, n * 5], 0.077, steel)
    box(9.12, 3.32, n * 5, 1.68, 0.072, 0.23, cream, lit)
  }
  for (let k of [-1, 1]) {
    box(9.37, 2.56, k * 4, 0.12, 1.145, 4.28, i.tint)
    for (let q of [-1, 1])
      plane(
        9.37 + q * 0.068,
        2.65,
        k * 4,
        4.18,
        0.762,
        label(i.jp, white, steel, 5.48, { size: 0.79 }),
        0xffffff,
        (q * pi) / 2,
      )
    for (let n = -4; n <= 4; n++) {
      box(5.73 + n * 0.49, 0.13, 16 * k, 0.471, 0.072, 4.56, '#948678')
    }
    for (let side of [-1, 1]) {
      const x = 5.73 + side * 3.37,
        z = 16 * k + 2.85 * side
      for (let j = 0; j < 9; j++)
        box(x, 0.2 + j * 0.4, z, 0.162, 0.403, 0.162, j % 2 ? '#ffb42d' : steel)
      for (let m of [-1, 1]) {
        box(x, 3.48, z, 0.12, 0.167, 1.86, '#f5b12a', detail, 0.78 * m)
        tube(x, 2.66, z + m * 0.28, 0.232, 0.19, steel, 0.232, 11, detail, 0, 0, pi / 2)
        tube(
          x + 0.102 * side,
          2.66,
          z + m * 0.28,
          0.163,
          0.034,
          m === 1 ? red : '#6d2734',
          0.163,
          11,
          lit,
          0,
          0,
          pi / 2,
        )
      }
    }
  }
  if (line === 3) {
    beacon(-27, -20, 12)
    for (let k of [-31, -8, 25, 35]) cottage(21, k, -pi / 2, seed(k), k % 2 ? 4.92 : 3.18)
    buildHarborTown()
    box(-9, 0.011, 0, 4, 0.029, 99, '#dab78b')
    for (let j = -9; j <= 9; j++) {
      const z = j * 5
      if (Math.abs(Math.abs(z) - 15) < 4) continue
      box(-11, 0.56, z, 0.11, 1.11, 0.112, white)
      box(-11, 0.83, z, 0.086, 0.117, 5.03, white)
      if (j % 3 === 0) tree(-15, 0, z, 4.25)
    }
    for (let j = 0; j < 5; j++) {
      const z = 2 + j * 6
      tube(-30, 1, z, 0.042, 2.87, white)
      tube(-30, 2.18, z, 1.74, 0.54, j % 2 ? '#e76957' : '#3ba3ae', 0.08, 10)
      box(-30, -0.449, z + 1.12, 2.12, 0.07, 0.89, cream)
    }
  } else {
    buildInahoTown(rotors)
    gate(-25, 24, pi / 2)
    for (let j = -3; j <= 3; j++) tree(-33, 0, j * 11, 6.5 + cos(j), j > 0)
    for (let k of [-1, 1]) box(-3, 0.011, 16 * k, 70, 0.024, 4.2, '#d2b982')
    box(-17, 0.016, 0, 3.4, 0.027, 92, '#d2b982')
  }
}
// The town ends on a tidal inlet to the north and a cherry-lined cutting to the south.
function gateway(line) {
  const sea = line === 3,
    ink = sea ? '#11627b' : '#38634f',
    trim = sea ? '#8bced4' : '#c66b45'
  const d = sea ? 43 : 56
  at(X(line, d), 0, Z(line, d), sea ? 0 : pi, () => {
    for (const side of [-1, 1]) {
      const x = 3.24 * side
      box(x, 2.57, 0, 0.29, 8.55, 0.37, ink)
      box(x, -0.64, 0, 0.69, 2.49, 0.89, '#9c9990')
      for (const h of [0.72, 5.98, 6.92]) box(x, h, 0, 0.42, 0.17, 0.48, trim)
      rod([x, 4.67, 0], [side * 1.67, 6.57, 0], 0.119, ink)
      box(x, 5.54, 0.28, 0.23, 0.42, 0.21, '#ffdf86', glow)
      box(x, 5.79, 0.28, 0.33, 0.08, 0.31, ink)
    }
    box(0, 6.46, 0, 7.56, 0.35, 0.32, ink)
    box(0, 6.6, 0.08, 4.55, 1.21, 0.43, ink)
    box(0, 7.23, 0.07, 4.86, 0.096, 0.66, trim)
    plane(
      0,
      6.68,
      0.303,
      4.44,
      0.96,
      label(sea ? '七 里 海 岸' : '稲 穂 原', ink, cream, 4.625, {
        size: 0.7,
        font: 'jp',
      }),
    )
    plane(
      0,
      6.155,
      0.304,
      4.44,
      0.23,
      label(sea ? 'S04    SHICHIRI   BEACH' : 'S05    INAHOHARA', ink, '#ffdf86', 19, { size: 0.84 }),
    )
  })
  if (sea) {
    // Parallel steel ribs of the approach span are outside the catenary.
    for (const side of [-1, 1]) {
      const x = 5.73 + side * 3.24
      let last
      for (let j = 0; j <= 22; j++) {
        const z = Z(line, 43 + 2 * j),
          h = 0.28 + 8.6 * sin((pi * j) / 22)
        const p = [x, h, z]
        if (last) rod(last, p, 0.203, ink, 0.203, detail, 8)
        if (j % 2 === 0) {
          rod([x, -0.45, z], p, 0.08, trim)
          box(x, -0.34, z, 0.53, 0.38, 0.51, ink)
          if (h > 7) box(0.5 * (x + 5.73), h, z, 3.24, 0.21, 0.27, ink)
        }
        last = p
      }
      box(x, -0.46, Z(line, 65), 0.4, 0.76, 45, ink)
    }
  } else {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        const z = Z(line, 51 + 4.35 * i)
        const x = 5.73 + side * (5.4 + 0.52 * sin(i * 3))
        if (i >= 8 && i % 2 === 0) tree(x, 0, z, 6.7 + 1.6 * cos(i * 2 + side), true)
        for (let j = -2; j <= 2; j++) {
          tuft(x - side * 1.5, 0.51, z + j, 0.8 + 0.14 * cos(i + j), '#608447')
          tuft(x - side * 2, 0.76, z + j, 0.27, j % 2 ? '#f6bd49' : '#fff2b7')
        }
        if (i % 2 === 1 && i !== 1) {
          box(x - side * 2.27, 1.23, z, 0.13, 2.46, 0.13, wood)
          box(x - side * 2.27, 2.32, z, 0.42, 0.58, 0.42, '#ffdc97', glow)
          box(x - side * 2.27, 2.67, z, 0.61, 0.12, 0.61, ink)
        }
      }
    }
  }
}

// Anchor each stay on the actual curved deck, not the tangent at the tower.
function deckPoint(line, d, offset, height) {
  const yaw = heading(line, d)
  return [X(line, d) + offset * cos(yaw), Y(line, d) + height, Z(line, d) - offset * sin(yaw)]
}
function tower(d) {
  const line = 3
  at(X(line, d), Y(line, d), Z(line, d), heading(line, d), () => {
    for (const k of [-1, 1]) {
      box(k * 4.35, 3.1, 0, 0.85, 34.78, 1.51, white)
      box(k * 4.35, 0, 0, 1.13, 1.17, 1.94, '#468391')
      box(k * 4.35, 20.63, 0, 0.3, 0.3, 0.3, '#ff5f40', glow)
    }
    box(0, 18, 0, 9.48, 0.92, 1.1, cream)
    box(0, -0.94, 0, 9.48, 1.21, 2.01, '#638394')
  })
  for (const k of [-1, 1])
    for (const f of [-1, 1])
      for (let j = 1; j <= 5; j++) {
        const end = d + f * j * 6
        rod(
          deckPoint(line, d, k * 4.35, 20 - j * 0.7),
          deckPoint(line, end, k * 3.57, 0.11),
          0.065,
          cream,
          0.065,
          detail,
          6,
        )
        at(X(line, end), Y(line, end), Z(line, end), heading(line, end), () => {
          box(k * 3.57, -0.13, 0, 0.43, 0.58, 0.51, '#438696')
        })
      }
}
function track(line, a, b) {
  const sea = line === 3
  for (let d = a; d < b; d += 1.5) {
    const t = d + 0.75,
      x = X(line, t),
      z = Z(line, t),
      y = Y(line, t),
      yaw = heading(line, t)
    const span = 1.5 / cos(yaw) + 0.047,
      bridge = onBridge(line, t),
      under = sea && t > 239 && t < 371
    const pitch = -Math.atan((Y(line, t + 0.75) - Y(line, t - 0.75)) / span) * lines[line].sign
    at(x, y, z, yaw, () => {
      if (sea && bridge) {
        const width = t < 100 ? 6.52 : 7.61
        box(0, -0.44, 0, width, 0.62, span + 0.15, '#457284', detail, pitch)
        for (const k of [-1, 1])
          box(k * (width / 2 - 0.15), -0.14, 0, 0.23, 0.29, span + 0.14, '#90b7bf', detail, pitch)
      }
      box(0, -0.35, 0, 4.33, 0.729, span + 0.22, bridge ? '#638394' : '#7e7672', detail, pitch)
      for (let j of [-0.37, 0.37]) box(0, 0.019, j, 2.44, 0.081, 0.244, wood, detail, pitch)
      for (let k of [-1, 1]) {
        box(k * 0.79, 0.085, 0, 0.111, 0.121, span, '#a6a4a0', detail, pitch)
        if (bridge) {
          const railEdge = k * (sea ? 2.74 : 1.97)
          if (Math.floor(t / 1.5) % 2 === 0) box(railEdge, 0.5, 0, 0.085, 1.37, 0.092, cream, detail)
          for (let h of [0.31, 1.1])
            box(railEdge, h, 0, 0.085, 0.078, span + 0.045, cream, detail, pitch)
          if (!sea) {
            const j = Math.floor(t / 6) % 2
            box(k * 2.73, 6.11, 0, 0.452, 0.478, span + 0.24, red)
            box(k * 2.73, -0.11, 0, 0.45, 0.671, span + 0.24, red)
            box(
              k * 2.73,
              (j ? 1 - (t % 6) / 6 : (t % 6) / 6) * 6,
              0,
              0.227,
              0.26,
              span * 1.58,
              red,
              solids,
              (-lines[line].sign * (j ? -1 : 1) * pi) / 4,
            )
          }
        } else if (!under) {
          box(k * 1.97, -2.32, 0, 0.25, 4.62, span + 0.16, '#70695e', detail, pitch)
        }
      }
      if (under) {
        for (let j = -5; j <= 5; j++) {
          const alpha = j * 0.301
          box(
            3.47 * sin(alpha),
            2.15 + 3.47 * cos(alpha),
            0,
            1.23,
            0.35,
            span + 0.38,
            j % 2 ? '#48445a' : '#343346',
            detail,
            pitch,
            0,
            -alpha,
          )
        }
        for (let k of [-1, 1]) {
          box(k * 3.43, 1.08, 0, 0.44, 2.95, span + 0.3, '#413d4a', detail)
          box(k * 3.18, 0.72, 0, 0.093, 0.096, span + 0.28, '#c57536', detail)
          box(k * 3.104, 1.243, 0, 0.122, 0.101, span + 0.36, '#bb7949', detail)
          box(k * 3.172, 2.086, 0, 0.066, 0.058, span + 0.33, '#696070', detail)
          if (Math.floor(t / 1.5) % 3 === 0) {
            box(k * 3.035, 2.434, 0, 0.154, 0.189, 1.92, '#ffd686', glow)
            box(k * 3.045, 1.53, 0.99, 0.085, 2.8, 0.115, '#777387', detail)
            box(k * 3.025, 1.765, 0.74, 0.142, 0.142, 0.258, '#a2eceb', glow)
          }
        }
      }
      if (bridge && Math.floor(t / 1.5) % 10 === 0) box(0, -9, 0, 3.47, 17.52, 1.448, '#bcb7ab')
    })
  }
  if (sea) for (const d of [486, 567, 648, 729]) if (d >= a && d < b) tower(d)
  for (let d = Math.ceil(a / 15) * 15; d < b; d += 15) {
    const x = X(line, d),
      y = Y(line, d),
      z = Z(line, d)
    if (sea && d > 240 && d < 370) continue
    if (d < 1051 || d > 1109) {
      at(x, y, z, heading(line, d), () => {
        const offset = sea && onBridge(line, d) ? 2.36 : 2.22
        box(offset, 3, 0, 0.132, 6.3, 0.139, steel)
        box(0.88, 5.91, 0, 3.59, 0.128, 0.132, steel)
        rod([offset, 4.6, 0], [0.81, 5.91, 0], 0.049, steel)
        rod([0, 5.135, 0], [0, 5.91, 0], 0.029, steel)
      })
    }
    rod(
      [x, y + 5.135, z],
      [X(line, d + 15), Y(line, d + 15) + 5.135, Z(line, d + 15)],
      0.026,
      steel,
      0.026,
      detail,
      4,
    )
  }
}

function earth(line, a, b) {
  const sea = line === 3
  const vertices = [],
    colors = [],
    faces = []
  const c = new T.Color()
  const bank = (x, t) => {
    const r = Math.abs(x)
    const hills =
      (sea ? T.MathUtils.smoothstep(t, 112, 180) : 1) *
      clamp((r - 40) / 65, 0, 1) *
      (17 +
        8 * sin(t * 0.033 + x * 0.023) +
        7 * cos(x * 0.11 - t * 0.015) +
        1.46 * sin(x * 0.67 + t * 0.33))
    if (t > 1024) {
      if (sea && x < -26.73) return [(x + 26.73) * 0.056, '#f4d499']
      if (r < 42) return [0, sea && x < -19 ? '#ebce9e' : sea ? '#95af63' : '#9bba4e']
    }
    if (sea) {
      if (t < 96) return [-3, '#456d6a']
      if (t < 114 && r > 3) return [Math.max(-3, (t - 114) * 0.2 - 0.03 * Math.min(r, 28)), '#ad9e76']
      if (t > 205 && t < 374 && r > 14) {
        const cape = 1 - T.MathUtils.smoothstep(r, 14 + 4 * sin(t * 0.093), 58 + 9 * sin(t * 0.114))
        const foot = cape * (Y(line, t) + 11 + 3 * sin(t * 0.16 + r * 0.12)) - 2.7
        const ledge = 0.72 * sin(foot * 1.18 + t * 0.047) * T.MathUtils.smoothstep(r, 15, 26)
        const rock = foot < 4 ? '#897b64' : cos(foot * 0.8 + t * 0.068) > 0.44 ? '#667467' : '#436753'
        return [foot + ledge, rock]
      }
      if (t >= 370 && t < 760) return [-3, '#456d6a']
      if (t >= 760 && x < -5) return [-2, '#bcaf84']
      const rise = clamp(Math.min((t - 184) / 62, (411 - t) / 52), 0, 1)
      if (r < 3.1 && t > 238 && t < 372) return [-0.6, '#39463d']
      if (r > 2.7 && t > 238 && t < 372)
        return [Y(line, t) + rise * (11 + 6 * sin(x * 0.36 + t * 0.1)), '#447456']
      if (x < -25 && t < 188) return [-3, '#6a7965']
      if (t >= 760 && x > 3 && t < 964)
        return [
          (Y(line, t) +
            clamp((r - 4) * 0.6, 0, 12) +
            3 * sin(t * 0.112 + x * 0.068) +
            2 * cos(r * 0.34 + t * 0.04)) *
            T.MathUtils.smoothstep(t, 760, 826) *
            (1 - T.MathUtils.smoothstep(r, 60, 135)),
          '#52804e',
        ]
    } else {
      const distance = bankDistance(X(line, t) + x, Z(line, t))
      if (t > 485 && t < 670) {
        const edge = T.MathUtils.smoothstep(distance, -4.5, 4)
        const meadow = T.MathUtils.smoothstep(distance, 4, 20)
        const bed = -2.8 + 0.22 * sin(x * 0.16 + t * 0.19)
        const bridge = onBridge(line, t)
        const floodplain = 0.69 * sin(x * 0.052 + t * 0.063) + 0.45 * cos(x * 0.14 - t * 0.083)
        const margin = -0.18 + floodplain * meadow
        const approach = T.MathUtils.smoothstep(distance, 19, 37)
        const safeTrack = bridge ? 0 : Math.max(0, Y(line, t) - 0.21) * clamp((6 - r) * 0.33, 0, 1)
        return [
          T.MathUtils.lerp(T.MathUtils.lerp(bed, margin, edge), r > 28 ? hills : safeTrack, approach),
          distance < -2 ? '#576f55' : distance < 3 ? '#9b9672' : distance < 13 ? '#829a59' : '#88a65a',
        ]
      }
      if (r > 30 && t >= 183 && t < 1020) {
        const slope = T.MathUtils.smoothstep(r, 30, 55)
        const ridges = sin((t + x * 0.57 + sin(x * 0.076) * 9) * 0.125)
        const contour = 0.88 * slope * ridges
        return [hills + contour, hills > 14 ? '#587e66' : ridges > 0.34 ? '#a0ae64' : '#719947']
      }
    }
    const y = r > 31 ? hills : Math.max(0, Y(line, t) - 0.18) * clamp((6 - r) * 0.33, 0, 1)
    return [
      y,
      r < 4 ? '#ada783' : r > 45 ? (y > 16 ? '#44745e' : '#669454') : sea ? '#94ae64' : '#9bbc4c',
    ]
  }
  const xs = [
    -164, -123, -103, -86, -70, -58, -49, -42, -36, -32, -27, -24, -19, -12, -7, -5, -3, -2, 0, 2, 3, 5,
    7, 12, 19, 24, 27, 32, 36, 42, 49, 58, 70, 86, 103, 123, 164,
  ]
  for (let j = 0; j <= 15; j++) {
    const t = a + ((b - a) * j) / 15
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i],
        n = vertices.length / 3
      const [y, color] = bank(x, t)
      vertices.push(X(line, t) + x, y, Z(line, t))
      c.set(color).multiplyScalar(
        0.92 + 0.07 * sin(x * 11 + t * 0.23) + 0.045 * cos(x * 0.53 + t * 0.58),
      )
      colors.push(c.r, c.g, c.b)
      if (i && j) faces.push(n - xs.length - 1, n - 1, n, n, n - xs.length, n - xs.length - 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(faces)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, terrain)
  mesh.receiveShadow = true
  return mesh
}
// Each plant shares a single indexed model. Only stems and heads bend with the wind.
function patchGeometry(flower) {
  const positions = [],
    colors = [],
    indices = []
  const card = (p, q, r, s, col) => {
    const i = positions.length / 3
    positions.push(...p, ...q, ...r, ...s)
    const c = new T.Color(col)
    for (let k = 0; k < 4; k++) colors.push(c.r, c.g, c.b)
    indices.push(i, i + 1, i + 2, i + 2, i + 3, i)
  }
  for (let i = 0; i < 5; i++) {
    const x = cos(2.4 * i),
      z = sin(2.4 * i)
    card(
      [-0.033, 0, 0],
      [0.036, 0, 0],
      [x * 0.17, 0.48, z * 0.18],
      [x * 0.35, 0.57 + i * 0.05, z * 0.32],
      i % 2 ? '#9ec638' : '#62982e',
    )
  }
  if (flower) {
    card([-0.021, 0, 0], [0.021, 0, 0], [0.018, 1.08, 0], [-0.018, 1.08, 0], '#507e36')
    for (let i = 0; i < 10; i++) {
      const a = i * pi * 0.2
      card(
        [0, 1, 0],
        [0.173 * cos(a - 0.37), 1 + 0.173 * sin(a - 0.37), 0],
        [0.232 * cos(a), 1 + 0.232 * sin(a), 0.017],
        [0.17 * cos(a + 0.37), 1 + 0.17 * sin(a + 0.37), 0],
        i % 2 ? '#ffcb19' : '#ffad0f',
      )
      for (let k of [-1, 1])
        card(
          [0, 1, 0.02 * k],
          [0.089 * cos(a), 1 + 0.089 * sin(a), 0.02 * k],
          [0.089 * cos(a + 0.633), 1 + 0.089 * sin(a + 0.633), 0.02 * k],
          [0, 1, 0.02 * k],
          '#672e16',
        )
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
const plants = [patchGeometry(false), patchGeometry(true)]
function fields(group, a, random) {
  const flowers = (a >= 315 && a < 495) || (a >= 1035 && a < 1125)
  const n = smallDevice ? 620 : 1520
  const grass = new T.InstancedMesh(plants[+flowers], grain, n)
  const dummy = new T.Object3D()
  let count = 0
  for (let i = 0; i < n; i++) {
    const t = a + 45 * random(),
      k = i % 2 ? 1 : -1
    let u = k * (4.6 + 16 * random())
    if (t > 178 && t < 320 && k < 0 && Math.abs(u + 10.6) < 1.4) continue
    if (t >= 1025) {
      if (k === 1 || Math.abs(Math.abs(t - 1080) - 16) < 2.5) continue
      u = -26 - 10 * random()
    }
    dummy.position.set(X(4, t) + u, 0, Z(4, t))
    dummy.rotation.y = -k * 1.54 + random() * 0.97 - 0.47
    dummy.scale.setScalar((0.71 + random() * 0.62) * (flowers ? 1.43 : 1.07))
    dummy.updateMatrix()
    grass.setMatrixAt(count, dummy.matrix)
    grass.setColorAt(count++, new T.Color().setScalar(0.8 + random() * 0.5))
  }
  grass.count = count
  grass.receiveShadow = true
  group.add(grass)
}
function windmill(x, y, z, h, rotors) {
  const blades = moving(() => {
    for (let j = 0; j < 3; j++) {
      const a = (j * 2 * pi) / 3
      const tip = [0, h * 0.594 * cos(a), h * 0.594 * sin(a)]
      rod([0, 0, 0], tip, h * 0.034, white, h * 0.007, detail, 6)
      rod([0, tip[1] * 0.87, tip[2] * 0.87], tip, h * 0.012, red, h * 0.007, detail, 6)
    }
    tube(0, 0, 0, 0.84, 1.43, white, 0.46, 12, detail, 0, 0, pi / 2)
  })
  blades.position.set(x - Math.sign(x - 6) * 1.16, y + h, z)
  rotors.push(blades)
  tube(x, y + h * 0.5, z, h * 0.049, h, cream, h * 0.021, 10)
  box(x, y + h, z, 2.48, 1.31, 1.29, white)
}
function maritimePine(x, y, z, h, rand) {
  const tilt = (rand() - 0.5) * h * 0.5
  const mid = [x + tilt * 0.25, y + 0.51 * h, z - 0.12 * h],
    top = [x + tilt, y + 0.94 * h, z]
  rod([x, y - 0.23, z], mid, h * 0.055, '#543d32', h * 0.036, detail)
  rod(mid, top, h * 0.039, '#523d36', h * 0.021, detail)
  for (let j = 0; j < 9; j++) {
    const a = 2.4 * j + x,
      r = h * (0.43 - 0.046 * j),
      v = h * (0.51 + 0.052 * j)
    const px = x + (tilt * v) / h + r * cos(a),
      pz = z + r * sin(a)
    rod(mid, [px, y + v, pz], 0.061, '#64483a', 0.024, detail)
    const s = h * (0.21 + 0.07 * rand())
    stamp(leaves, px, y + v, pz, s * 1.21, s * 0.47, s, '#185250', detail, 0, a, 0.08)
    stamp(
      leaves,
      px,
      y + v + 0.17 * s,
      pz,
      s * 1.02,
      s * 0.51,
      s * 0.93,
      j < 4 ? '#35705a' : '#719954',
      detail,
      0,
      a,
      0.08,
    )
  }
}
function island([x, z, w, h, crest], light) {
  const rand = seed(1931 - 38 * z)
  const rim = (a, r, y) => [x + cos(a) * w * r, y, z + sin(a) * h * r]
  const sectors = smallDevice ? 32 : 56
  const summit = crest - 1.1
  let last
  for (let i = 0; i <= sectors; i++) {
    const a = (i * 2 * pi) / sectors
    const r = coastRadius(a, x)
    const edge = rim(a, r, -1.1)
    const profile = [
      rim(a, r * 1.03, -2.5),
      edge,
      rim(a, 0.85 * r, 0.17 * crest - 0.95),
      rim(a, 0.69 * r, crest * (0.56 + 0.08 * sin(7 * a)) - 1.1),
      rim(a, 0.48 * r, summit - 0.16),
      [x, summit, z],
    ]
    if (last) {
      const colors = ['#516269', '#a59778', '#766e5b', '#64813d', '#8ba347']
      for (let j = 0; j < 5; j++) {
        const c = colors[j]
        triangle(last[j], profile[j + 1], profile[j], c, terrain)
        triangle(last[j], last[j + 1], profile[j + 1], c, terrain)
      }
    }
    last = profile
    const size = 0.53 + rand() * 0.92
    stamp(
      stone,
      edge[0],
      -1.17 + rand() * 0.38,
      edge[2],
      size,
      size * 0.67,
      size * 1.2,
      ['#746f61', '#58656a', '#8a8576'][i % 3],
      detail,
      0.17,
      a,
      0.11,
    )
    const p = rim(a, r * (0.62 + 0.065 * rand()), crest * 0.35 - 0.99)
    stamp(
      stone,
      ...p,
      1.18 + rand(),
      crest * 0.32,
      1.29 + rand(),
      i % 2 ? '#6a675d' : '#787364',
      detail,
      0.1,
      a,
      0.13,
    )
    if (i % 2 === 0) {
      const q = rim(a, 0.54 * r, summit - 0.44)
      tuft(...q, 0.9 + rand() * 0.64, i % 4 ? '#58823f' : '#7d994e')
    }
  }
  const trees = light ? 4 : Math.floor(w * 0.64)
  for (let j = 0; j < trees; j++) {
    const p = rim(j * 2.4 + x, light ? 0.41 : 0.09 + 0.31 * rand(), summit - 0.18)
    if (!light || p[0] < x + 2) maritimePine(...p, 2.15 + 2.71 * rand(), rand)
  }
  if (!light) return
  // The lighthouse has a small service landing and a stepped path up the
  // rocky face facing the carriage. Fit the path to the same cliff rings.
  const angle = 0.53
  const shoreRadius = coastRadius(angle, x)
  const point = (radius, y) => rim(angle, radius * shoreRadius, y)
  const ringHeights = [
    [0.48, summit - 0.16],
    [0.69, crest * (0.56 + 0.08 * sin(7 * angle)) - 1.1],
    [0.85, 0.17 * crest - 0.95],
    [1, -1.1],
  ]
  const a = point(0, 0),
    b = point(1, 0)
  const yaw = Math.atan2(a[2] - b[2], b[0] - a[0])
  for (let i = 0; i < 13; i++) {
    const r = 0.46 + i * 0.042
    const hi = Math.max(
      1,
      ringHeights.findIndex(([radius]) => radius >= r),
    )
    const [r0, y0] = ringHeights[hi - 1],
      [r1, y1] = ringHeights[hi]
    const y = T.MathUtils.lerp(y0, y1, clamp((r - r0) / (r1 - r0), 0, 1)) + 0.13
    box(...point(r, Math.max(y, -0.37)), 0.78, 0.15, 1.06, i % 3 ? '#b8a58a' : '#918376', detail, 0, yaw)
  }
  for (let i = 0; i < 8; i++) {
    const p = point(0.99 + i * 0.035, -0.36)
    box(...p, 0.51, 0.14, 1.27, i % 2 ? '#9f7c53' : '#89674b', detail, 0, yaw)
    if (i % 3 === 0) {
      const q = [sin(yaw) * 0.49, 0, cos(yaw) * 0.49]
      for (const side of [-1, 1]) tube(p[0] + q[0] * side, -0.98, p[2] + q[2] * side, 0.07, 1.55, wood)
    }
  }
  at(x, summit, z, 0, () => {
    tube(0, 0.18, 0, 2.64, 0.48, '#c6b499', 2.53, 24)
    beacon(0, 0, 12)
    for (let j = 0; j < 2; j++) ring(0, 12.54 + j * 0.34, 0, 1.91, 0.034, white, detail, pi / 2)
    for (let j = 0; j < 4; j++) box(0, j * 2.38 + 3.1, 2.01 - j * 0.17, 0.46, 0.64, 0.13, steel)
    for (let i = 0; i < 16; i++) {
      const a = (i * 2 * pi) / 16,
        b = a + pi / 8
      const p = (t) => [4.75 * cos(t), 0.72, 3.9 * sin(t)]
      if (i !== 3 && i !== 4) rod(p(a), p(b), 0.037, white)
      rod([4.75 * cos(a), -0.16, 3.9 * sin(a)], p(a), 0.044, white)
    }
    box(-0.2, 0.97, -3.8, 4.85, 2, 2.46, white)
    for (const k of [-1, 1]) box(-0.2, 2.16, -3.8 + k * 0.74, 5.28, 0.2, 1.64, red, detail, 0.35 * k)
    box(2.25, 1.2, -3.8, 0.08, 0.8, 1.14, '#ffe39a', glow)
  })
}
function sail(x, z, scale) {
  at(x, -1.1, z, 0.31 * sin(z), () => {
    const m = scale
    // A pointed bow and a taut jib beside the fuller mainsail.
    for (const side of [-1, 1]) {
      let last
      for (let j = 0; j <= 10; j++) {
        const p = j * 0.1,
          u = (p - 0.5) * 6.4 * m
        const r = (0.18 + 0.9 * (1 - (p * 2 - 1) ** 2)) * (1 - p ** 8) * side * m
        const hull = [
          [0.75 * r, -0.24, u],
          [r, 0.34 * m, u],
          [r * 1.04, 0.42 * m, u],
          [r * 1.07, (0.64 + 0.21 * p ** 5) * m, u],
          [0, 0.67 * m, u],
        ]
        if (last)
          for (let k = 0; k < 4; k++) {
            const c = [white, '#bf493b', cream, wood][k]
            triangle(last[k], last[k + 1], hull[k], c, terrain)
            triangle(hull[k], last[k + 1], hull[k + 1], c, terrain)
          }
        last = hull
      }
    }
    box(0, 0.69 * m, -0.45 * m, 1.31 * m, 0.49 * m, 2.17 * m, cream)
    box(0, 0.88 * m, -0.45 * m, 1.34 * m, 0.2 * m, 1.97 * m, '#284255')
    tube(0, 4.35 * m, 0, 0.047 * m, 8.7 * m, steel)
    triangle([0, 8.7 * m, 0], [0, 8.4 * m, 0], [0, 8.52 * m, -0.81 * m], red, terrain)
    for (const k of [-1, 1]) {
      const height = k === -1 ? 8.42 : 7.03
      rod([0, height * m, 0], [0, 0.62 * m, k * 2.92 * m], 0.018, steel, 0.018, detail)
      const point = (u, v) => [
        m * 0.38 * sin(pi * u) * (1 - v),
        m * (1.34 + (height - 1.34) * v + 0.14 * u),
        k * m * (0.077 + 2.67 * u * (1 - v)),
      ]
      for (let j = 0; j < 7; j++)
        for (let l = 0; l < 5; l++) {
          const a = point(j / 7, l / 5),
            b = point((j + 1) / 7, l / 5),
            c = point(j / 7, (l + 1) / 5),
            d = point((j + 1) / 7, (l + 1) / 5)
          const col = k < 0 ? white : l === 1 ? '#de6746' : '#f7bc82'
          triangle(a, b, c, col, terrain)
          if (l !== 4) triangle(c, b, d, col, terrain)
        }
    }
  })
}
function school(x, z) {
  at(x, 0, z, pi / 2, () => {
    box(0, 5.15, 0, 36, 10.3, 8.5, '#f0dbb7')
    for (let floor = 0; floor < 3; floor++) {
      const y = 2.22 + floor * 3.23
      box(0, y + 1.45, 4.33, 36.4, 0.31, 1.25, '#e1ad8b')
      for (let i = -8; i <= 8; i++) {
        box(i * 2, y, 4.29, 1.84, 2.11, 0.21, cream)
        box(i * 2, y, 4.42, 1.64, 1.92, 0.12, i % 3 ? '#6995af' : '#a7ccda', i % 3 ? detail : lit)
        box(i * 2, y, 4.51, 0.055, 2, 0.032, white, detail)
      }
    }
    box(0, 7, 4.62, 4.77, 14, 3.6, '#cc7253')
    tube(0, 11.98, 6.47, 1.55, 0.19, steel, 1.55, 24, detail, pi / 2)
    tube(0, 11.98, 6.59, 1.36, 0.04, cream, 1.36, 24, lit, pi / 2)
    for (let j = 0; j < 12; j++)
      box(1.14 * sin((j * pi) / 6), 11.98 + 1.14 * cos((j * pi) / 6), 6.64, 0.07, 0.17, 0.05, steel)
    rod([0, 11.98, 6.67], [0.5, 12.4, 6.67], 0.083, steel)
    rod([0, 11.98, 6.67], [0, 10.98, 6.67], 0.055, steel)
    box(0, 14.21, 4.62, 5.16, 0.51, 3.87, steel)
    for (let i = -4; i <= 4; i++) tree(i * 4.5, 0, 10, 5.5 + sin(i), true)
  })
}
function props(line, a, rand, rotors) {
  const sea = line === 3
  for (let j = 0; j < 9; j++) {
    const d = a + 5 * j,
      x = X(line, d),
      z = Z(line, d)
    if (d >= (sea ? 115 : 90) && d <= 180) {
      if (j % 3 === 0) {
        const p = x - 5.92
        tube(p, 3.63, z, 0.1, 7.26, steel, 0.088, 8)
        box(p, 6.75, z, 1.94, 0.126, 0.12, steel)
        for (const k of [-1, 0, 1]) {
          tube(p + k * 0.76, 6.95, z, 0.093, 0.212, cream)
          if (d < 163)
            wire(
              [p + k * 0.76, 7, z],
              [X(line, d + 15) - 5.92 + k * 0.76, 7, Z(line, d + 15)],
              0.43,
              0.017,
            )
        }
      }
      for (let k of [-1, 1]) {
        // Leave a west-window view corridor onto the village green.
        if (line === 4 && k === -1 && d <= 130) continue
        if (j % 2 === 0) cottage(x + 12 * k, z, (-k * pi) / 2, rand, rand() > 0.42 ? 5.2 : 3.25)
        else tree(x + 7 * k, 0, z, 4 + rand() * 4, rand() > 0.7)
        tree(x + 19 * k, 0, z, 7 + rand() * 3)
      }
    }
    if (sea) {
      if ((d > 179 && d < 238) || (d >= 760 && d < 961)) {
        for (let k of [-1, 1]) {
          if (k < 0 && d > 700) continue
          const h = 8 + rand() * 3
          stamp(stone, x + k * 11, Y(line, d) * 0.49, z, 7.2, h, 7.1, '#697969', detail)
          tree(x + k * 10, Y(line, d) * 0.49 + h * 0.45, z, 6 + rand() * 6)
        }
      }
      if (d >= 394 && d < 1010 && j === 3) {
        const side = d > 740 ? -1 : rand() > 0.36 ? -1 : 1
        const px = x + side * (29 + rand() * 43)
        if (!islands.some(([u, v, w, h]) => Math.abs(px - u) < w + 8 && Math.abs(z - v) < h + 9))
          sail(px, z, 0.67 + 0.54 * rand())
      }
    } else {
      if ((d > 180 && d < 492) || (d >= 655 && d < 1020)) {
        for (let k of [-1, 1]) {
          if (j % 3 === 0) tree(x + k * (26 + rand() * 5), 0, z, 5 + rand() * 4, rand() > 0.78)
          if (j === 4 && d < 490) cottage(x + k * 30, z, (-k * pi) / 2, rand, 4.8)
          if (d > 315 && d < 495)
            for (let q = 0; q < 9; q++)
              tuft(
                x + k * (13 + rand() * 14),
                0.49,
                z + rand() * 4,
                1.24,
                rand() > 0.5 ? '#edb826' : '#88a832',
              )
          if (d < 321 || d > 850) {
            if (k === -1)
              box(x - 10.6, 0.11, z, 2.22, 0.18, 5.42, '#c6b485', detail, 0, heading(line, d))
            box(x + k * 15, 0.031, z, 18, 0.062, 5.02, '#82c6b8', paddy)
            if (j % 3 === 0) box(x + k * 15, 0.13, z + 2.5, 19, 0.26, 0.39, '#b5a65e', detail)
            for (let i = 0; i < 5; i++)
              box(x + k * 15, 0.1, z + i - 0.5, 16, 0.126, 0.087, '#9ebf4c', detail)
          }
          for (let i = 0; i < 3; i++)
            tuft(x + k * (46 + rand() * 37), 2 + rand() * 8, z + i * 2, 5 + rand() * 6, '#408053')
        }
      }
      if (d === 695 || d === 740 || d === 810 || d === 870)
        windmill(x - 38, 0, z, 15 + rand() * 5, rotors)
      if (d === 835) school(x - 32, z)
      if (d === 905) gate(x - 14, z, pi / 2)
      if (d >= 505 && d < 650 && j === 2) {
        // Leave the river open under the bridge. Group gravel and willow
        // trees on the banks rather than making isolated green islands.
        for (const px of [-76, -56, -34, 34, 56, 76]) {
          const bankZ = riverCenter(px)
          const width = riverWidth(px)
          for (const side of [-1, 1]) {
            const anchor = bankZ + side * (width + 5)
            if (anchor < a - 2 || anchor >= a + 43) continue
            const shore = anchor + side * rand() * 2
            stamp(stone, px, -0.52, shore - side * 4, 1.8 + rand(), 0.77, 1.4, '#a29f82', detail)
            tree(px + rand() * 3, -0.2, shore + side * 2, 4.8 + rand() * 2.8)
            for (let i = 0; i < 4; i++)
              tuft(px - 5 + i * 3, 0.16, shore + side * sin(i), 0.86, '#8d9d53')
            for (let i = 0; i < 5; i++) {
              const nx = px + i * 0.84 - 2
              const nz = bankZ + side * (width + 1.1 + rand() * 1.8)
              const tip = 0.37 + rand() * 0.5
              rod([nx, -0.61, nz], [nx + 0.12, tip, nz - side * 0.19], 0.035, '#8c9a52', 0.01, detail, 4)
              stamp(round, nx + 0.12, tip, nz - side * 0.19, 0.058, 0.145, 0.059, '#907650', detail)
            }
          }
        }
      }
    }
  }
  if (a === 1080) {
    at(0, 0, Z(line, 1080), 0, () => station(line, rotors))
    if (!sea) windmill(26, 0, Z(line, 1080) + 19, 21, rotors)
  }
}
const paddy = new T.MeshPhongMaterial({
  vertexColors: true,
  specular: '#ffffdf',
  shininess: 42,
})
// Aoba is a through-train landmark, not a selectable stop yet. Use real
// world coordinates in the resident approach chunk so both directions see it.
function aobaVillage() {
  const road = '#b7aa8a'
  box(aobaGate.x, 0.056, 95.7, 3.58, 0.11, 14.0, road)
  box(-18, 0.056, 105.1, 8.4, 0.11, 2.13, road)
  box(-14.6, 0.056, 109, 1.62, 0.11, 7.2, road)
  box(-21.5, 0.058, 106.7, 3.28, 0.12, 31.2, road)
  box(-26.7, 0.067, 111.7, 11.06, 0.13, 2.88, road)
  cottage(-28, 96, pi / 2, seed(35091), 3.75)
  cottage(-32, 119.8, pi / 2, seed(35189), 4.32)
  tree(-29.94, 0, 105.3, 6.5)
  tree(-33.6, 0, 125.1, 5.8)
  const green = '#315e56'
  // The cooperative shop's open display sits above the road facing the train.
  at(-18.9, 0, 110.55, pi / 2, () => {
    box(0, 0.151, 0, 6.85, 0.29, 4.9, '#887b6c')
    box(0, 1.43, -2.13, 6.57, 2.89, 0.14, '#eadaba')
    for (const k of [-1, 1]) {
      box(k * 3.21, 1.44, -0.26, 0.15, 2.9, 3.83, '#d2b28e')
      box(k * 3.11, 1.48, 1.92, 0.18, 2.96, 0.2, wood)
      box(k * 1.6, 3.12, -0.18, 3.51, 0.18, 5.36, '#485462', solids, 0, 0, -k * 0.18)
      box(k * 1.84, 0.63, 1.37, 2.21, 0.7, 0.73, '#97734d')
      box(k * 1.84, 1.03, 1.37, 2.35, 0.15, 0.87, wood)
    }
    box(0, 2.8, 2.05, 6.61, 0.18, 1.53, wood)
    box(0, 2.64, 2.79, 6.66, 0.26, 0.08, green)
    for (let i = 0; i < 9; i++) {
      if (i % 2 === 0) box((i - 4) * 0.7, 2.627, 2.84, 0.28, 0.23, 0.04, '#ecc792')
      const k = i < 5 ? -1 : 1
      const x = k * (1.02 + (i % 5) * 0.37)
      box(x, 1.206, 1.55, 0.28, 0.19, 0.26, i % 3 ? '#b47b49' : '#939f4d')
    }
    box(0, 2.68, 2.87, 4.02, 0.49, 0.08, green)
    plane(0, 2.68, 2.915, 3.82, 0.43, label('青葉共同売店', green, cream, 8.49, { night: 1.05 }))
    box(0, 2.49, -0.24, 0.42, 0.27, 0.36, '#ffdfa6', lit)
    box(2.65, 0.32, 2.66, 0.56, 0.64, 0.4, red)
    box(2.65, 0.5, 2.879, 0.28, 0.035, 0.03, cream)
  })
  // Kitchen gardens in the foreground and a single water trough by the lane.
  box(-16.7, 0.07, 96.8, 6.35, 0.14, 10.2, '#857656')
  for (let j = 0; j < 5; j++)
    box(-19.14 + j * 1.19, 0.19, 96.8, 0.53, 0.24, 9.35, j % 2 ? '#587d49' : '#86a657', detail)
  for (let j = 0; j < 8; j++) {
    const z = 91.6 + 1.12 * j
    box(-13.6, 0.38, z, 0.087, 0.76, 0.09, '#a18c71', detail)
  }
  box(-13.6, 0.51, 95.5, 0.07, 0.082, 7.86, '#a18c71', detail)
  box(-22.6, 0.29, 104.38, 0.66, 0.58, 1.72, '#92998b', detail)
  box(-22.6, 0.585, 104.38, 0.48, 0.023, 1.48, '#74a098', detail)
}

export function section(line, index) {
  const a = index * 45,
    b = a + 45,
    rand = seed(45 * line + index * 1099),
    rotors = []
  const group = moving(() => {
    if (index === 1) {
      gateway(line)
      rod(
        [5.73, 5.135, line === 3 ? -39 : 47.5],
        [5.73, 5.135, Z(line, line === 3 ? 45 : 60)],
        0.024,
        steel,
      )
    }
    track(line, index === 1 && line === 3 ? 37.5 : index === 1 ? 49.5 : a, b)
    if (line === 3) {
      for (const reef of islands) {
        const d = -reef[1] - 2
        if (d >= a && d < b) island(reef, reef === lighthouse)
      }
    }
    props(line, a, rand, rotors)
    if (line === 4 && index === 1) {
      box(aobaGate.x, 0.028, 66.8, 3.98, 0.055, 43.8, '#cbbb99')
      for (const k of [-1, 1]) {
        const x = aobaGate.x + k * 2.07
        box(x, 0.6, 67.4, 0.102, 0.105, 42.9, wood, detail)
        for (let i = 0; i < 11; i++) {
          const z = 46 + i * 4.29
          box(x, 0.44, z, 0.125, 0.88, 0.12, wood, detail)
          if (i % 3 === 1) box(x, 0.92, z, 0.17, 0.18, 0.17, '#ffe2ab', lit)
        }
      }
    }
    if (line === 4 && index === 2) aobaVillage()
  })
  group.add(earth(line, index === 1 ? (line === 3 ? 39 : 51) : a, b))
  if (line === 4 && ((a >= 180 && a < 495) || (a >= 675 && a < 1025) || a === 1035 || a === 1080))
    fields(group, a, rand)
  return {
    group,
    rotors,
    grass: group.children.find((o) => o.isInstancedMesh),
  }
}
