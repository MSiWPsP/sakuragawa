import { V, sin, cos, clamp, action, collider, effects } from './kit.js'
import { puppet, angle, blink } from './puppet.js'

const paths = []
export function updateCats(s, dt) {
  for (const cat of paths) {
    const direction = s.rain > 0.13 ? 1 : s.rain < 0.05 ? -1 : 0
    const next = clamp(cat.u + (direction * dt * 1.56) / cat.span, 0, 1)
    const z = cat.start - cat.span * next
    const x = cat.fromX + cat.dx * next
    const close = Math.hypot(x - s.x, z - s.z) < 0.51
    const busy = s.t - s.petTime < 2.58 && Math.hypot(cat.x - s.x, cat.z - s.z) < 2.36
    cat.moving =
      next !== cat.u &&
      !busy &&
      !(close && Math.hypot(x - s.x, z - s.z) < Math.hypot(cat.x - s.x, cat.z - s.z))
    if (cat.moving) {
      cat.u = next
      cat.z = cat.action.z = cat.bounds.z = z
      cat.x = cat.action.x = cat.bounds.x = x
      cat.facing = direction === 1 ? Math.PI : 0
    }
  }
}
export const catPositions = () =>
  paths.map((c) => ({ x: c.x, z: +c.z.toFixed(3), sheltered: c.u === 1, moving: c.moving }))
export function cat(x, z, yaw, col) {
  const dark = col === '#53525a',
    peach = col === '#f9dfb0'
  const stripe = dark ? '#272539' : peach ? '#aa693d' : '#ae5727'
  const cream = '#fff4df',
    pink = '#ee9792',
    ink = '#342635',
    iris = dark ? '#e5af63' : '#7bb6a4'
  const { root, bone, ell, line, loft, curve, done } = puppet()
  const torso = bone(root, 0, 0.155, -0.044),
    head = bone(torso, 0, 0.329, 0.139)
  const face = bone(head, 0, 0.004, 0.152)
  loft(
    torso,
    [
      [-0.155, 0.08, 0.12, 0, -0.02],
      [-0.13, 0.176, 0.205, 0, -0.04],
      [-0.043, 0.192, 0.22, 0, -0.054],
      [0.074, 0.168, 0.19, 0, -0.03],
      [0.217, 0.133, 0.136, 0, 0.052],
      [0.278, 0.109, 0.108, 0, 0.106],
      [0.306, 0.01, 0.02, 0, 0.12],
    ],
    (a, b, c) => (c > 0.075 + b * 0.39 && Math.abs(a) < 0.098 ? cream : col),
    24,
  )
  ell(torso, 0, 0.122, 0.102, 0.117, 0.191, 0.095, cream, 0.17)
  const ears = [],
    paws = []
  for (let side of [-1, 1]) {
    const s = side
    ell(torso, s * 0.116, -0.02, -0.058, 0.088, 0.123, 0.146, col, -0.18, 0, 0, 14)
    ell(root, s * 0.153, 0.043, 0.018, 0.065, 0.039, 0.096, cream, 0, s * 0.21)
    const leg = bone(torso, s * 0.081, 0.146, 0.102)
    paws.push(leg)
    loft(
      leg,
      [
        [-0.255, 0.039, 0.047, 0, 0.099],
        [-0.189, 0.044, 0.044, 0, 0.093],
        [-0.088, 0.043, 0.057, 0, 0.049],
        [0.003, 0.052, 0.052, 0, 0],
        [0.044, 0.009, 0.018, 0, 0],
      ],
      (a, b) => (b < -0.18 ? cream : col),
    )
    ell(leg, 0, -0.253, 0.11, 0.058, 0.041, 0.071, cream)
    for (let j = -1; j <= 1; j++)
      ell(
        leg,
        j * 0.027,
        -0.26,
        0.154 - 0.006 * Math.abs(j),
        0.022,
        0.026,
        0.027,
        cream,
        0,
        0,
        0,
        8,
      )
    for (let i = 0; i < 2; i++)
      ell(leg, 0, -0.14 + i * 0.044, 0.079 - i * 0.018, 0.044, 0.012, 0.05, stripe, 0.39)
    const ear = bone(head, s * 0.113, 0.096, -0.002)
    ears.push(ear)
    loft(
      ear,
      [
        [-0.06, 0.09, 0.073],
        [-0.001, 0.081, 0.054],
        [0.071, 0.047, 0.03, 0.032 * s, -0.004],
        [0.139, 0.01, 0.009, 0.056 * s, 0.001],
        [0.144, 0.001, 0.001, 0.056 * s],
      ],
      col,
      16,
    )
    loft(
      ear,
      [
        [-0.005, 0.056, 0.009, 0, 0.052],
        [0.069, 0.029, 0.009, 0.033 * s, 0.026],
        [0.115, 0.001, 0.001, 0.048 * s, 0.013],
      ],
      pink,
      10,
    )
  }
  // Cheek volume, pale chin, tabby markings and a white blaze.
  ell(
    head,
    0,
    0,
    0,
    0.206,
    0.169,
    0.176,
    (u, v, w) => {
      if (w > 0.24 && (v < -0.18 + 0.14 * cos(4 * u) || Math.abs(u) < 0.15 - v * 0.32)) return cream
      if (w < -0.25 && sin(u * 13 + v * 2) > 0.72) return stripe
      return col
    },
    0,
    0,
    0,
    40,
  )
  for (let i = -1; i <= 1; i++) {
    const X = i * 0.045
    curve(
      head,
      [
        [X * 1.35, 0.148, 0.067],
        [X, 0.107, 0.13],
        [X * 0.8, 0.072 + Math.abs(i) * 0.016, 0.154],
      ],
      0.009,
      stripe,
      6,
    )
  }
  for (let s of [-1, 1]) {
    ell(head, s * 0.049, -0.055, 0.133, 0.085, 0.063, 0.058, cream)
    for (let k = 0; k < 2; k++) {
      curve(
        head,
        [
          [s * 0.193, 0.019 - k * 0.04, 0.036],
          [s * 0.181, 0.01 - k * 0.041, 0.078],
          [s * 0.147, 0.002 - k * 0.044, 0.12],
        ],
        0.008,
        stripe,
        6,
      )
    }
    const a = 0.08 * s
    ell(face, a, 0.008, 0.003, 0.038, 0.046, 0.015, ink, 0, s * 0.35, 0, 18)
    ell(face, a, 0.006, 0.011, 0.033, 0.039, 0.013, iris, 0, s * 0.35, 0, 20)
    ell(face, a, 0.011, 0.018, 0.021, 0.034, 0.009, '#241c31', 0, s * 0.35, 0, 16)
    ell(face, a - 0.008, 0.028, 0.027, 0.01, 0.011, 0.005, '#fffef8')
    ell(face, a + 0.012, -0.003, 0.026, 0.004, 0.005, 0.003, '#fffcd2')
    ell(head, s * 0.109, -0.039, 0.15, 0.025, 0.009, 0.005, '#f6a396', 0, 0.57 * s)
    for (let k = 0; k < 3; k++) {
      const h = -0.044 - 0.012 * k
      curve(
        head,
        [
          [s * 0.077, h, 0.181],
          [s * 0.162, h + 0.01, 0.206],
          [s * (0.265 - 0.014 * k), h + 0.023 - 0.018 * k, 0.18],
        ],
        0.0017,
        '#fdf2d8',
        7,
        4,
      )
      ell(head, s * (0.069 + k * 0.008), h, 0.188, 0.0028, 0.003, 0.0027, '#91604a', 0, 0, 0, 6)
    }
    curve(
      head,
      [
        [0, -0.061, 0.191],
        [s * 0.022, -0.074, 0.191],
        [s * 0.044, -0.062, 0.19],
      ],
      0.0037,
      ink,
      7,
    )
  }
  ell(head, 0, -0.039, 0.19, 0.021, 0.013, 0.012, '#bc6e6b')
  line(head, [0, -0.047, 0.19], [0, -0.061, 0.19], 0.003, ink)
  ell(torso, 0, 0.235, 0.082, 0.149, 0.039, 0.148, dark ? '#e35e67' : '#b62742')
  ell(torso, 0, 0.207, 0.226, 0.033, 0.036, 0.035, '#ffbb38')
  ell(torso, 0, 0.216, 0.255, 0.009, 0.009, 0.009, '#fff3bd')
  ell(torso, 0, 0.193, 0.258, 0.006, 0.006, 0.005, '#683c31')
  const tail = []
  let node = bone(root, 0, 0.111, -0.201)
  for (let i = 0; i < 11; i++) {
    tail.push(node)
    const r = 0.035 + (i > 4 ? 0.009 : 0),
      c = i === 10 ? cream : i % 3 === 1 ? stripe : col
    line(node, [0, 0, 0], [0, 0, 0.065], r, c, r, 9)
    ell(node, 0, 0, 0.061, r, r, r, c)
    node = bone(node, 0, 0, 0.063)
  }
  const body = done(1, 1.08)
  body.position.set(x, 0, z)
  body.rotation.y = yaw
  const path = {
    x,
    z,
    fromX: x,
    dx: dark ? -0.954 : 0,
    start: z,
    u: 0,
    span: dark ? 3.18 : peach ? 1.015 : 0.49,
    moving: false,
    action: action(x, z, 1.76, 'cat', '摸摸小猫'),
    bounds: collider(x, z, 0.31, 0.32, 'cat'),
  }
  paths.push(path)
  let previous = 0
  effects.push((s) => {
    x = path.x
    body.position.x = x
    z = path.z
    const stride = path.moving ? sin(s.t * 21) : 0
    body.position.z = z
    body.position.y =
      (dark ? 0.112 * clamp((-z - 20.76) / 0.27, 0, 1) : 0) + Math.abs(stride) * 0.065
    body.scale.y = 1 + Math.abs(stride) * 0.053
    paws[0].rotation.x = stride * 0.37
    const d = Math.hypot(x - s.x, z - s.z),
      dt = Math.min(0.25, s.t - previous)
    previous = s.t
    body.visible = d < 35
    if (!body.visible) return
    const t = s.t,
      pet = t - s.petTime
    const joy = d < 2.43 && pet < 2.55 ? sin((Math.PI * pet) / 2.55) : 0
    const neighbor =
      d > 4.2 &&
      s.life.locals.find((f) => !f.resting && Math.abs(f.x - x) < 2.16 && Math.abs(f.z - z) < 2.16)
    const glance = path.moving
      ? path.facing
      : peach && path.u > 0.55
        ? 0
        : neighbor
          ? Math.atan2(neighbor.x - x, neighbor.z - z)
          : d < 4.2
            ? Math.atan2(s.x - x, s.z - z)
            : yaw + 0.21 * sin(t * 0.93 + x)
    body.rotation.y +=
      angle(glance - body.rotation.y) * (1 - Math.exp(-dt * (path.moving ? 14 : 4.2)))
    head.rotation.y =
      clamp(angle(glance - body.rotation.y), -0.57, 0.57) + joy * 0.27 * sin(pet * 5.1)
    head.rotation.z = 0.056 * sin(1.74 * t + x) + 0.3 * joy * sin(pet * 5)
    head.rotation.x =
      -clamp(Math.atan2(s.eye - 0.47, d) * Math.max(0, 1 - d / 4.2), 0, 0.84) -
      0.22 * joy -
      (neighbor ? 0.28 : 0) +
      0.063 * sin(t * 1.55 + x)
    head.position.y = 0.329 + 0.036 * joy
    if (s.petView?.cat === path.action) {
      // The contact point follows the forehead as the cat leans into the hand.
      const target = (s.petView.contact ??= V())
      const stroke = 0.76 + 0.23 * sin(pet * 6.4)
      head.localToWorld(
        target.set(0.022 * sin(pet * 4.2), 0.178 * cos(stroke), 0.183 * sin(stroke)),
      )
    }
    torso.scale.y = 1 + 0.021 * sin(t * 3.2 + x)
    face.scale.y = Math.max(0.065, blink(t + Math.abs(z), 3.91) * (1 - Math.min(1, joy * 1.64)))
    ears.forEach(
      (b, i) =>
        (b.rotation.z =
          (i ? 1 : -1) *
          (0.054 + joy * 0.38 + 0.31 * Math.pow(Math.max(0, cos(t * 2.51 + i + x)), 22))),
    )
    paws[1].rotation.x = -1.54 * joy - stride * 0.37
    paws[1].rotation.z = 0.39 * joy
    tail.forEach((b, i) => {
      b.rotation.y = i === 0 ? -2.31 : 0.239 + 0.071 * sin(t * 2.21 - i * 0.44)
      b.rotation.x = i < 5 ? 0 : -0.113 - 0.09 * cos(t * 2.53 + i * 0.44) - joy * 0.096
    })
    if (d < 2.4)
      s.catState = {
        sheltered: path.u === 1,
        color: dark ? '黑白' : peach ? '奶油' : '橘白',
        action: joy > 0.01 ? '蹭手' : face.scale.y < 0.3 ? '眨眼' : '抬头',
      }
  })
}
