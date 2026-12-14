// S05: station-local metres. X is east; positive Z is south. The two
// level crossings at z=±16 and the western field path at x=-17 belong to
// wayside.js. Keep these definitions independent of streamed mesh lifetimes.
import { fieldRest, fieldRestFits } from './inaho-rest.js'
import {
  at,
  box,
  floor,
  rod,
  tube,
  ring,
  triangle,
  local,
  moving,
  detail,
  lit,
  solids,
  painted,
  lettering,
  label,
  plane,
  decal,
  pi,
  sin,
  cos,
  smallDevice,
} from './kit.js'

export const inahoVenues = [
  {
    id: 'mill',
    kind: 'mill',
    name: '穗风精米所',
    subtitle: '水车、石臼与米俵',
    x: 21,
    z: -23,
    yaw: 0,
    door: 'south',
    w: 8.8,
    d: 7.4,
    radius: 2.15,
    interactions: ['转动石臼', '接一捧新米'],
  },
  {
    id: 'radio',
    kind: 'radio',
    name: '稻穗广播室',
    subtitle: '木壳收音机与村里的电波',
    x: -10,
    z: -6,
    yaw: -pi / 2,
    door: 'west',
    w: 7.4,
    d: 6.5,
    radius: 2.15,
    interactions: ['调到花田频道', '播放放学铃'],
  },
  {
    id: 'hall',
    kind: 'hall',
    name: '夕穗集会所',
    subtitle: '地炉、草席与热饭团',
    x: -9,
    z: 24,
    yaw: pi,
    door: 'north',
    w: 9.4,
    d: 7.6,
    radius: 2.15,
    interactions: ['捏一个盐饭团', '听檐下风铃'],
  },
]

// Direction cosines for the axis-aligned rooms. In a room +v points out
// of the entrance. These tests don't depend on which rail chunks are loaded.
const rooms = inahoVenues.map((v) => ({ v, c: Math.round(cos(v.yaw)), s: Math.round(sin(v.yaw)) }))
const doorHalf = 1.36
export function inahoRoomAt(x, z) {
  for (const { v, c, s } of rooms) {
    const a = x - v.x,
      b = z - v.z
    if (Math.abs(a * c - b * s) < v.w / 2 - 0.1 && Math.abs(b * c + a * s) < v.d / 2 - 0.1) return v
  }
  return null
}

// Unstaffed outbuildings and fixed props, expressed as footprint rectangles.
// Only the three signed buildings above have open, walkable interiors.
const sheds = [
  [23.8, -7.4, 7.8, 6.5],
  [23.8, 5.3, 7.8, 7.4],
  [33.4, -23, 6.4, 7.8],
  [-0.6, 26.2, 5, 6.9],
  [-8.2, -31, 7.4, 6.5],
]
const paddies = [
  [-6.4, 6.9, 14.8, 10.7],
  [33.7, 0, 8.6, 23],
  [17, 29.8, 12.5, 14.4],
  [-8.2, -22.6, 15.8, 6.8],
]
const blocks = [
  ...sheds,
  ...paddies,
  [15, -28, 2.3, 18.3], // mill race, wheel and trestle
  [28, -23, 3.1, 3.1], // silo
  [18.7, 4.8, 1.05, 5.8], // rice drying rack
  [-25, 21.64, 0.5, 0.5],
  [-25, 26.36, 0.5, 0.5], // existing torii posts
]
export function inahoFits(x, z) {
  if (!fieldRestFits(x, z)) return false
  for (const { v, c, s } of rooms) {
    const a = x - v.x,
      b = z - v.z,
      u = Math.abs(a * c - b * s),
      f = b * c + a * s
    const side = v.w / 2,
      front = v.d / 2
    if (u > side + 0.32 || Math.abs(f) > front + 0.32) continue
    if (u > side - 0.32 || f < -front + 0.32) return false
    if (f > front - 0.32 && u > doorHalf - 0.32) return false
    // Workbench, hearth and the side racks stop short of the entry aisle.
    if (f < -0.76 || (u > side - 1.24 && f < 1.95)) return false
  }
  for (const [cx, cz, w, d] of blocks)
    if (Math.abs(x - cx) < w / 2 + 0.23 && Math.abs(z - cz) < d / 2 + 0.23) return false
  return true
}

const bark = '#604138',
  pine = '#a76842',
  clay = '#a44e3d',
  wheat = '#ecc974',
  soot = '#38434d',
  snow = '#fff1cf',
  green = '#35635a',
  brass = '#d39c55'
const b = (x, y, z, w, h, d, c, m = detail) => box(x, y, z, w, h, d, c, m)
const trim = [green, clay, '#43577b']
const signs = [
  ['穂風精米所', '01    /    RICE MILL'],
  ['稲穂放送室', '02    /    FM  83.5'],
  ['夕穂集会所', '03    /    COMMUNITY HALL'],
  ['稲穂原', 'INAHOHARA    ·    S05'],
]
// A single tiny, cached atlas for all eave signs, landmarks and waymarkers.
function sign(i, x, y, z, w) {
  const sheet = painted(
    'inaho:signs',
    512,
    512,
    (c) => {
      for (let j = 0; j < 4; j++) {
        const t = 128 * j
        c.fillStyle = trim[j] || bark
        c.fillRect(0, t, 512, 128)
        c.strokeStyle = wheat
        c.lineWidth = 3
        c.strokeRect(8, t + 8, 496, 112)
        lettering(c, signs[j][0], 256, t + 46, 59, snow, 800, 'serif', 471)
        lettering(c, signs[j][1], 256, t + 96, 21, wheat, 700, 'sans-serif', 457)
      }
    },
    0.13,
    0.75,
  )
  b(x, y, z, w + 0.1, w / 4 + 0.09, 0.087, bark)
  decal(x, y, z + 0.046, w, w / 4, sheet, i, 1, 4)
}

function roof(w, d, h, pitch, tint) {
  // Timber truss, closed gable ends, contrasting ridge and two deep eaves.
  const rise = Math.tan(pitch) * w * 0.5
  for (const k of [-1, 1]) {
    const z = (k * d) / 2
    triangle([(-w / 2) * k, h, z], [(w / 2) * k, h, z], [0, h + rise, z], snow)
    box(
      (k * (w + 0.96)) / 4,
      h + rise * 0.5 - 0.24 * Math.tan(pitch),
      0,
      (w + 0.96) / (2 * cos(pitch)) + 0.05,
      0.164,
      d + 1.1,
      tint,
      solids,
      0,
      0,
      -k * pitch,
    )
    b(k * (w / 2 + 0.46), h - 0.48 * Math.tan(pitch) - 0.035, 0, 0.19, 0.2, d + 1.16, soot)
    b(0, h, z, w + 0.16, 0.2, 0.18, bark)
    b(0, h + rise * 0.5, z, 0.155, rise, 0.17, bark)
    for (const side of [-1, 1])
      rod([0, h + rise, z + 0.06 * k], [side * w * 0.5, h, z + 0.06 * k], 0.077, bark, 0.077, detail, 5)
    const n = smallDevice ? 4 : 8
    for (let j = 0; j <= n; j++)
      box(
        (k * (w + 0.96)) / 4,
        h + rise * 0.5 - 0.24 * Math.tan(pitch) + 0.096,
        (j / n - 0.5) * (d + 0.92),
        (w + 0.96) / (2 * cos(pitch)),
        0.038,
        0.056,
        soot,
        detail,
        0,
        0,
        -k * pitch,
      )
  }
  b(0, h + rise + 0.12, 0, 0.29, 0.21, d + 1.25, soot)
}

function windowFrame(x, z, width) {
  b(x, 1.56, z, width, 1.36, 0.07, bark)
  b(x, 1.56, z + 0.045, width - 0.17, 1.2, 0.048, '#abbbc4')
  for (let j = -1; j <= 1; j++) b(x + width * 0.234 * j, 1.56, z + 0.076, 0.046, 1.18, 0.034, bark)
  b(x, 1.78, z + 0.079, width, 0.046, 0.046, bark)
  b(x, 0.88, z + 0.079, width + 0.17, 0.095, 0.21, pine)
}

function room(v, i) {
  const w = v.w,
    d = v.d,
    f = d / 2,
    A = w / 2,
    t = trim[i],
    h = i === 0 ? 3.95 : i === 1 ? 3.18 : 3.45
  at(v.x, 0, v.z, v.yaw, () => {
    const wall = i === 0 ? '#eddab6' : i === 1 ? '#e8dfc8' : '#f4e3c0'
    b(0, 0.043, 0, w, 0.086, d, i === 2 ? '#bdac6a' : '#a17457')
    b(0, h / 2, -f, w, h, 0.15, wall, solids)
    b(0, h - 0.14, 0, w, 0.095, d, '#b9916a')
    for (let j = -3; j <= 3; j++) {
      b((j * w) / 8, 0.09, 0, 0.024, 0.008, d - 0.1, i === 2 ? green : '#835940')
      if (j % 2 === 0) b((j * w) / 8, h - 0.24, 0, 0.135, 0.2, d, bark)
    }
    if (i === 2) for (const z of [-1.8, 0, 1.8]) b(0, 0.093, z, w, 0.012, 0.036, green)
    for (const k of [-1, 1]) {
      const span = A - doorHalf,
        cx = k * (doorHalf + span / 2)
      b(k * A, h / 2, 0, 0.15, h, d, wall, solids)
      b(cx, h / 2, f, span, h, 0.15, wall, solids)
      for (const z of [-f, f]) b(k * A, h / 2, z, 0.19, h, 0.23, bark)
      b(k * doorHalf, 1.26, f, 0.16, 2.52, 0.27, bark)
      for (const z of [-f - 0.082, f + 0.082]) {
        const broad = z < 0 ? A : span
        b(z < 0 ? k * A * 0.5 : cx, 0.435, z, broad, 0.87, 0.068, t)
        b(z < 0 ? k * A * 0.5 : cx, 0.858, z, broad + 0.04, 0.084, 0.09, bark)
      }
      b(k * (A + 0.08), 0.48, 0, 0.072, 0.96, d, t)
      b(k * (A - 0.09), 0.52, 0, 0.069, 1.04, d, pine)
      for (let j = -1; j <= 1; j++) b(k * (A + 0.12), h * 0.5, j * f * 0.58, 0.076, h, 0.098, bark)
      windowFrame(cx, f + 0.11, span - 0.38)
      at(k * (A + 0.1), 0, 0, (k * pi) / 2, () => windowFrame(0, 0, 3.17))
      at(k * (A - 0.1), 0, 0, (-k * pi) / 2, () => windowFrame(0, 0, 3.17))
      // Shoulder-height shelves on the sides, with a clear walkable centre.
      b(k * (A - 0.54), 0.415, 0.19, 0.81, 0.67, 2.65, i === 2 ? pine : bark)
      b(k * (A - 0.54), 0.774, 0.19, 0.88, 0.095, 2.75, brass)
      for (let j = 0; j < 4; j++)
        b(
          k * (A - 0.54),
          0.91 + (j % 2) * 0.065,
          -0.73 + j * 0.58,
          0.47,
          0.23 + (j % 2) * 0.11,
          0.46,
          i === 0 ? wheat : i === 1 ? [green, brass, clay, soot][j] : snow,
        )
    }
    b(0, (h + 2.48) / 2, f, 2 * doorHalf, h - 2.48, 0.16, t)
    b(0, 2.45, f, doorHalf * 2 + 0.26, 0.155, 0.25, bark)
    b(0, 0.043, f + 0.54, w + 0.26, 0.084, 1.14, pine)
    b(0, 0.084, f + 0.55, 2.44, 0.026, 0.79, t)
    box(0, 2.56, f + 0.51, w + 0.34, 0.14, 1.28, soot, solids, 0.14)
    sign(i, 0, 2.66, f + 1.12, 2.88)
    for (const k of [-1, 1]) {
      b(k * 1.6, 2.24, f + 0.56, 0.052, 0.52, 0.052, bark)
      tube(k * 1.6, 2.04, f + 0.56, 0.135, 0.32, '#ffe8a9', 0.15, 7, lit)
      b(k * 1.6, 1.87, f + 0.56, 0.25, 0.07, 0.25, bark)
      b(k * 1.6, 1.68, f + 0.56, 0.09, 0.33, 0.023, t)
    }
    roof(
      w,
      d,
      h,
      i === 0 ? 0.39 : i === 1 ? 0.15 : 0.3,
      i === 0 ? green : i === 1 ? '#954133' : '#536578',
    )
    // Pendant, work space and display panel have distinct silhouettes per venue.
    b(0, (h + 2.45) / 2, -0.65, 0.028, h - 2.45, 0.028, soot)
    tube(0, 2.4, -0.65, 0.39, 0.2, t, 0.12, 10, detail)
    tube(0, 2.289, -0.65, 0.196, 0.048, '#fff0bd', 0.196, 10, lit)
    b(0, 1.63, -f + 0.1, w * 0.78, 2.14, 0.17, bark)
    b(0, 1.64, -f + 0.205, w * 0.74, 1.94, 0.073, i === 1 ? '#334545' : green)
    if (i === 0) mill(f)
    if (i === 1) broadcast(f, h)
    if (i === 2) hearth(f)
  })
}

// The mill stones are stacked around the same axle, backed by the grain chute.
function mill(f) {
  for (const k of [-1, 1]) {
    b(k * 1.43, 1.27, -2.7, 0.16, 2.51, 0.18, pine)
    for (let n = 0; n < 3; n++) {
      const x = k * (2.12 + (n % 2) * 0.59),
        y = 0.44 + Math.floor(n / 2) * 0.69,
        z = -1.79
      tube(x, y, z, 0.32, 0.69, wheat, 0.286, 8, detail)
      for (const t of [-0.19, 0.19]) tube(x, y + t, z, 0.326, 0.059, bark, 0.326, 8, detail)
    }
  }
  b(0, 2.53, -2.7, 3.22, 0.19, 0.35, pine)
  tube(0, 2.01, -2.55, 0.22, 0.87, brass, 0.93, 8, detail)
  box(0, 1.456, -2.16, 0.44, 0.095, 0.93, pine, detail, 0.44)
  for (const j of [0, 1, 2])
    tube(
      0,
      0.31 + j * 0.345,
      -1.86,
      0.75,
      0.33,
      j === 0 ? bark : j === 1 ? '#b6aa94' : '#857d72',
      0.73,
      14,
    )
  tube(0.47, 1.321, -1.69, 0.07, 0.44, pine, 0.073, 8, detail)
  b(-1.21, 0.316, -1.54, 0.85, 0.48, 0.87, pine)
  b(-1.21, 0.562, -1.54, 0.72, 0.026, 0.76, snow)
  sign(0, 0, 2.9, -f + 0.27, 2.23)
}

function broadcast(f, h) {
  b(0, 0.526, -1.91, 4.7, 0.86, 1.31, pine)
  b(0, 1, -1.91, 4.93, 0.1, 1.38, soot)
  b(-0.61, 1.49, -1.85, 2.15, 0.85, 0.53, '#6f452e')
  b(-0.61, 1.52, -1.58, 1.98, 0.66, 0.024, '#c98750')
  b(-0.61, 1.67, -1.558, 1.73, 0.19, 0.025, '#a2e8d0', lit)
  for (let i = 0; i < 14; i++)
    b(-1.39 + i * 0.12, 1.65, -1.537, 0.017, i % 3 ? 0.064 : 0.15, 0.018, green)
  for (const x of [-1.31, 0.09]) tube(x, 1.38, -1.52, 0.119, 0.1, snow, 0.114, 9, detail, pi / 2)
  for (let i = 0; i < 6; i++) b(-0.985 + i * 0.15, 1.37, -1.539, 0.068, 0.22, 0.028, bark)
  b(1.1, 1.09, -1.66, 0.38, 0.09, 0.35, soot)
  rod([1.1, 1.13, -1.68], [0.77, 1.53, -1.65], 0.033, soot, 0.033, detail, 6)
  tube(0.78, 1.59, -1.65, 0.11, 0.25, '#cac7ba', 0.11, 8, detail)
  for (let j = 0; j < 4; j++) b(0.78, 1.53 + j * 0.041, -1.545, 0.11, 0.011, 0.011, soot)
  for (let j = 0; j < 15; j++)
    b(
      (j - 7) * 0.25,
      1.69,
      -f + 0.27,
      0.128,
      0.19 + 0.77 * (0.5 + 0.5 * cos(j * 2.35)),
      0.062,
      j > 10 ? clay : '#9cc8a6',
      lit,
    )
  sign(1, 0, 2.52, -f + 0.28, 2.59)
  // Small red-and-white broadcast aerial, visible from the adjacent field.
  const mast = h + 0.48
  for (let i = 0; i < 6; i++) {
    tube(0, mast + i * 0.91 + 0.45, 0, 0.081, 0.92, i % 2 ? snow : clay, 0.081, 7, detail)
    if (i >= 3) b(0, mast + i * 0.91, 0, 3.36 - i * 0.46, 0.049, 0.064, soot)
  }
  for (const k of [-1, 1])
    rod([0, mast + 3.48, 0], [k * 2.81, h + 0.3, 0], 0.022, soot, 0.022, detail, 5)
  tube(0, mast + 5.53, 0, 0.1, 0.18, '#ff4c3f', 0.1, 7, lit)
}

function hearth(f) {
  b(0, 0.225, -2.03, 2.25, 0.26, 1.78, bark)
  b(0, 0.374, -2.03, 1.81, 0.063, 1.43, soot)
  for (let i = 0; i < 8; i++)
    b(
      0.54 * sin(i * 2.4),
      0.426,
      -2.03 + 0.37 * cos(i * 2.4),
      0.29,
      0.06,
      0.14,
      i % 2 ? '#e56738' : '#ffb854',
      lit,
    )
  rod([0, 3.3, -2.03], [0, 1.37, -2.03], 0.038, bark, 0.038, detail, 6)
  ring(0, 1.057, -2.03, 0.37, 0.035, soot)
  tube(0, 0.774, -2.03, 0.33, 0.45, soot, 0.43, 10, detail)
  tube(0, 1.028, -2.03, 0.45, 0.084, pine, 0.44, 10, detail)
  for (const k of [-1, 1]) {
    b(2.28 * k, 0.36, -1.92, 1.88, 0.53, 1.22, pine)
    b(2.28 * k, 0.648, -1.92, 1.97, 0.087, 1.31, bark)
    for (let j = 0; j < 3; j++) {
      const x = 2.28 * k + (j - 1) * 0.43
      tube(x, 0.73, -1.8, 0.209, 0.05, '#98bbba', 0.21, 9, detail)
      tube(x, 0.84, -1.8, 0.155, 0.206, snow, 0.086, 6, detail)
      b(x, 0.819, -1.668, 0.116, 0.15, 0.058, green)
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 1.41
    b(x, 1.68, -f + 0.265, 0.99, 1.64, 0.04, snow)
    tube(x, 1.96, -f + 0.308, 0.241, 0.03, [clay, wheat, green][j], 0.241, 14, detail, pi / 2)
    for (let k = -1; k < 2; k++) b(x, 1.23 + 0.126 * k, -f + 0.31, 0.69 - 0.066 * k, 0.046, 0.016, pine)
  }
}

function waterwheel(rotors) {
  const pivot = local(15, 1.55, -23.1),
    origin = local(0, 0, 0)
  // moving() creates a nested group. Cancel just the station translation
  // while sketching the wheel so its local X axis stays on its own hub.
  const rotor = moving(() =>
    at(-origin.x, -origin.y, -origin.z, 0, () => {
      for (const k of [-1, 1]) ring(k * 0.4, 0, 0, 1.28, 0.095, bark, detail, 0, pi / 2)
      for (let j = 0; j < 12; j++) {
        const a = (j * pi) / 6
        box(0, 1.31 * cos(a), 1.31 * sin(a), 1.09, 0.24, 0.115, pine, detail, a)
        if (j < 6) box(0, 0, 0, 0.19, 2.55, 0.122, bark, detail, a)
      }
    }),
  )
  rotor.position.copy(pivot)
  rotor.userData.inahoMill = true
  rotors?.push(rotor)
  tube(15.44, 1.55, -23.1, 0.166, 2.7, soot, 0.166, 8, detail, 0, 0, pi / 2)
  b(14.28, 0.92, -23.1, 0.25, 1.79, 0.31, bark)
  floor(15, 0.056, -28, 2.27, 18.3, detail, '#65aeb0')
  for (const k of [-1, 1]) b(15 + k * 1.115, 0.17, -28, 0.17, 0.34, 18.3, '#928579')
  for (let i = 0; i < 22; i++)
    b(
      15 + 0.55 * sin(i * 4),
      0.069,
      -36.77 + i * 0.822,
      0.61 + 0.22 * cos(i),
      0.014,
      0.064,
      i % 2 ? '#a6d4c7' : '#82c2c4',
    )
  for (const k of [-1, 1]) b(15 + k * 0.87, 0.77, -19.2, 0.15, 1.54, 0.18, bark)
  for (let i = 0; i < 4; i++) b(15, 0.29 + i * 0.21, -19.2, 1.76, 0.177, 0.144, pine)
  b(15, 1.56, -19.2, 2.14, 0.165, 0.17, soot)
  ring(15, 1.32, -19, 0.266, 0.043, clay)
  b(15, 1.32, -19, 0.49, 0.049, 0.06, clay)
}

function barn([x, z, w, d], i) {
  const h = i % 2 ? 3.24 : 4.1,
    wall = ['#ae6a46', '#efe2be', '#967245', '#ddbd86', '#d0d6bc'][i]
  at(x, 0, z, i < 2 ? -pi / 2 : 0, () => {
    if (i < 2) [w, d] = [d, w]
    const f = d / 2
    box(0, h / 2, 0, w, h, d, wall, solids, 0, 0, 0, 0.31)
    roof(w, d, h, i % 2 ? 0.24 : 0.39, i === 2 ? clay : soot)
    for (const k of [-1, 1]) {
      b(k * (w / 2 - 0.06), h / 2, f, 0.19, h, 0.21, bark)
      b(k * 0.86, 1.26, f + 0.074, 1.67, 2.52, 0.166, bark)
      for (let j = 0; j < 3; j++) b(k * (0.335 + j * 0.53), 1.22, f + 0.17, 0.486, 2.31, 0.054, pine)
      b(
        k * 0.86,
        1.67,
        f + 0.207,
        1.48,
        0.79,
        0.048,
        i % 2 ? '#b1c4c7' : '#f3bc72',
        i % 2 ? detail : lit,
      )
      b(k * 0.86, 1.67, f + 0.235, 0.054, 0.79, 0.037, bark)
      for (const q of [-1, 1])
        b(k * (w / 2 + 0.015), 1.79, q * d * 0.21, 0.08, 1.12, d * 0.23, '#749493')
    }
    b(0, 2.61, f + 0.31, w, 0.155, 0.95, soot)
  })
}

function farmyard() {
  for (const [x, z, w, d] of paddies) {
    b(x, 0.054, z, w, 0.096, d, '#86904a')
    floor(x, 0.108, z, w - 0.48, d - 0.49, detail, '#75aa9b')
    const n = smallDevice ? 9 : 14
    for (let j = 0; j < n; j++) {
      const X = x + (w - 0.97) * (j / (n - 1) - 0.5)
      b(X, 0.16, z, 0.17, 0.16, d - 0.95, ['#a8b940', '#bad054', '#839f44'][j % 3])
      if (!smallDevice) b(X + 0.109, 0.117, z, 0.066, 0.012, d - 0.97, '#bdd999')
    }
  }
  for (let i = 0; i < 3; i++) b(18.7, 1.03, 2.29 + 2.51 * i, 0.11, 2.06, 0.114, bark)
  b(18.7, 1.88, 4.8, 0.142, 0.14, 5.74, pine)
  for (let i = 0; i < 12; i++) {
    const z = 2.3 + i * 0.456
    tube(18.7, 1.28, z, 0.252, 1.27, i % 3 ? wheat : '#d5a64e', 0.09, 6, detail)
    tube(18.7, 1.68, z, 0.15, 0.079, bark, 0.15, 6, detail)
  }
  tube(28, 2.96, -23, 1.47, 5.92, '#c5cebc', 1.47, 14)
  tube(28, 6.5, -23, 1.64, 1.16, green, 0.093, 14)
  for (let i = 0; i < 6; i++) tube(28, 0.38 + 1.06 * i, -23, 1.49, 0.125, '#6a7675', 1.49, 14, detail)
  // Indigo scarecrow at the turn off to the meeting hall.
  b(-1, 1.03, 11.5, 0.11, 2.06, 0.11, bark)
  b(-1, 1.35, 11.5, 1.66, 0.15, 0.26, '#536791')
  b(-1, 1.19, 11.5, 0.55, 0.68, 0.33, '#536791')
  tube(-1, 1.79, 11.5, 0.223, 0.429, snow, 0.226, 8, detail)
  tube(-1, 2.104, 11.5, 0.494, 0.24, wheat, 0.082, 9, detail)
  for (const k of [-1, 1]) b(-1 + k * 0.073, 1.817, 11.708, 0.044, 0.05, 0.022, soot)
  b(-1, 1.57, 11.5, 0.64, 0.118, 0.429, clay)
}

function waitingShelter() {
  // Clay-and-gravel spur beyond the torii; no new quest or postcard requirement.
  floor(-28.2, 0.035, 24, 11.2, 1.48, detail, '#c5aa7a')
  floor(-33.6, 0.038, 25.51, 1.56, 3.16, detail, '#c5aa7a')
  at(fieldRest.x, 0, fieldRest.z, 0, () => {
    b(0, 0.035, 0, 3.35, 0.07, 2.99, '#baa17d')
    for (const x of [-1.42, 1.42]) {
      for (const z of [-1.24, 1.24]) {
        b(x, 0.16, z, 0.31, 0.31, 0.31, '#8b897a')
        b(x, 1.57, z, 0.125, 2.84, 0.145, bark)
      }
      b(x, 2.92, 0, 0.17, 0.18, 2.76, pine)
    }
    for (const z of [-1.24, 1.24]) b(0, 2.91, z, 3.19, 0.17, 0.158, pine)
    roof(2.69, 2.22, 2.96, 0.18, '#4d675e')
    for (const x of [-0.74, 0.74]) {
      b(x, 0.229, 0.07, 0.085, 0.46, 0.38, bark)
      b(x, 0.66, 0.31, 0.065, 0.56, 0.06, bark)
      tube(x * 1.5, 2.35, 0.76, 0.104, 0.22, '#ffe0a0', 0.11, 8, lit)
    }
    for (const z of [-0.08, 0.07, 0.22]) b(0, 0.45, z, 1.8, 0.08, 0.134, pine)
    b(0, 0.78, 0.31, 1.84, 0.17, 0.09, pine)
    b(0, 2.61, -1.27, 1.84, 0.34, 0.08, bark)
    plane(0, 2.61, -1.32, 1.72, 0.26, label('田の休み処', green, snow, 6.6), 0xffffff, pi)
  })
}

export function buildInahoTown(rotors) {
  // Keep the through route continuous. The original crossing paths and
  // the row of flowering fields / torii / windmill remain in wayside.js.
  floor(15.61, 0.034, 0, 3.12, 32.2, detail, '#d8bc8a')
  floor(21, 0.039, -18.36, 3.55, 2.95, detail, '#dec798')
  floor(-14.38, 0.039, -6, 3.46, 2.89, detail, '#dec798')
  floor(-9, 0.039, 18.62, 3.58, 3.46, detail, '#dec798')
  floor(-19.81, 0.038, 24, 12.2, 2.25, detail, '#d8bc8a')
  for (const v of inahoVenues) {
    const k = cos(v.yaw),
      l = sin(v.yaw)
    for (let j = 0; j < 3; j++)
      floor(
        v.x + l * (v.d / 2 + 1.44 + j * 0.56),
        0.046,
        v.z + k * (v.d / 2 + 1.44 + j * 0.56),
        1.81,
        0.41,
        detail,
        j % 2 ? '#b6a086' : '#c5b89f',
        1,
        1,
        v.yaw,
      )
  }
  inahoVenues.forEach(room)
  sheds.forEach(barn)
  farmyard()
  waterwheel(rotors)
  waitingShelter()
}
