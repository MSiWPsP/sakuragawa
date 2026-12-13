import { sin, cos, TAU } from './kit.js'
import { makeHand } from './hands.js'

const coat = '#3c7478',
  panel = '#538e89',
  trim = '#245365',
  seam = '#2c6068',
  rib = '#23465b'
const cream = '#f8e9c9',
  coral = '#de7871',
  brass = '#e6b36e',
  denim = '#384769',
  navy = '#232f4b'
const pleat = (v, a, i) => {
  const bulge = 1 + 0.021 * cos(7 * a + i * 0.4) + 0.014 * sin(4 * a - i * 0.8)
  v.x *= bulge
  v.z *= bulge
}

export function jacket({ root, bone, loft, line, box, curve }) {
  const body = bone(root)
  // Shoulder line to hem. A separate front placket follows the curvature
  // of the shell so the zipper stays on the chest when the wearer leans.
  const shape = [
    [-0.094, 0.165, 0.115],
    [-0.087, 0.194, 0.128],
    [-0.042, 0.202, 0.137],
    [-0.023, 0.214, 0.144],
    [0.012, 0.212, 0.145],
    [0.093, 0.199, 0.132],
    [0.176, 0.184, 0.121],
    [0.24, 0.189, 0.127],
    [0.354, 0.211, 0.131],
    [0.416, 0.229, 0.122],
    [0.464, 0.231, 0.111],
    [0.503, 0.2, 0.098],
    [0.522, 0.075, 0.056],
    [0.525, 0, 0],
  ]
  loft(body, shape, (x, y) => (y < -0.037 ? trim : y > 0.405 ? panel : coat), 44, pleat)
  const front = shape.slice(1, -2).map(([y, w, d]) => [0, y, -d - 0.004])
  curve(body, front, 0.012, trim, 32, 8)
  curve(
    body,
    front.map(([x, y, z]) => [x, y, z - 0.01]),
    0.0036,
    brass,
    32,
    8,
  )
  for (const side of [-1, 1]) {
    curve(
      body,
      front.map(([x, y, z]) => [side * 0.021, y, z + 0.002]),
      0.0025,
      panel,
      32,
    )
    const pocket = [
      [side * 0.106, 0.158, -0.103],
      [side * 0.13, 0.092, -0.105],
      [side * 0.164, 0.013, -0.096],
    ]
    curve(body, pocket, 0.009, trim)
    curve(
      body,
      pocket.map(([x, y, z]) => [x, y + 0.006, z - 0.004]),
      0.004,
      panel,
    )
    box(
      body,
      side * 0.11,
      0.149,
      -0.111,
      0.014,
      0.032,
      0.007,
      brass,
      0,
      -side * 0.46,
      side * 0.34,
      true,
    )
    curve(
      body,
      [
        [side * 0.021, 0.376, -0.134],
        [side * 0.106, 0.388, -0.117],
        [side * 0.192, 0.416, -0.071],
      ],
      0.005,
      cream,
    )
    curve(
      body,
      [
        [side * 0.077, 0.478, -0.093],
        [side * 0.087, 0.392, -0.133],
        [side * 0.078, 0.272, -0.128],
      ],
      0.0045,
      cream,
    )
    line(body, [side * 0.078, 0.272, -0.128], [side * 0.077, 0.247, -0.132], 0.006, brass)
  }
  box(body, 0, 0.258, -0.146, 0.019, 0.026, 0.011, brass, 0, 0, 0, true)
  box(body, -0.004, 0.246, -0.152, 0.012, 0.032, 0.007, coral, -0.12, 0, -0.24, true)
  return body
}

export function sleeve(rig, side) {
  const { root, bone, ell, loft, curve, line } = rig
  const upper = bone(root),
    lower = bone(root)
  loft(
    upper,
    [
      [-0.38, 0.01, 0.01],
      [-0.36, 0.057, 0.058],
      [-0.329, 0.077, 0.079],
      [-0.301, 0.08, 0.081],
      [-0.243, 0.076, 0.076],
      [-0.21, 0.082, 0.079],
      [-0.195, 0.08, 0.079],
      [-0.16, 0.082, 0.086],
      [-0.044, 0.093, 0.092],
      [0.008, 0.091, 0.088],
      [0.057, 0.062, 0.06],
      [0.071, 0.01, 0.01],
    ],
    (x, y) => (y > -0.084 ? panel : coat),
    20,
    pleat,
  )
  loft(
    lower,
    [
      [-0.272, 0.046, 0.044],
      [-0.255, 0.059, 0.057],
      [-0.227, 0.065, 0.064],
      [-0.216, 0.068, 0.067],
      [-0.19, 0.065, 0.066],
      [-0.174, 0.07, 0.069],
      [-0.132, 0.074, 0.072],
      [-0.081, 0.077, 0.076],
      [-0.06, 0.074, 0.076],
      [-0.031, 0.082, 0.079],
      [0.006, 0.08, 0.078],
      [0.041, 0.061, 0.064],
      [0.062, 0.01, 0.01],
    ],
    (x, y, z) => (y < -0.24 ? seam : Math.abs(x) > 0.06 ? panel : coat),
    24,
    pleat,
  )
  // A knitted storm cuff with two woven stripes and a snap tab.
  ell(lower, 0, -0.298, 0, 0.048, 0.008, 0.048, rib, 0, 0, 0, 24)
  for (const [y, h, r, col] of [
    [-0.306, 0.054, 0.048, rib],
    [-0.295, 0.006, 0.049, cream],
    [-0.286, 0.004, 0.049, coral],
    [-0.264, 0.009, 0.055, trim],
  ]) {
    line(lower, [0, y, 0], [0, y + h, 0], r, col, r + 0.001, 32)
  }
  for (let j = 0; j < 40; j++) {
    const a = (j * TAU) / 40,
      x = 0.048 * sin(a),
      z = 0.048 * cos(a)
    line(lower, [x, -0.305, z], [x, -0.295, z], 0.00085, trim, 0.00085, 5)
  }
  curve(
    lower,
    [
      [0, -0.258, -0.058],
      [0, -0.227, -0.067],
      [0, -0.19, -0.069],
      [0, -0.118, -0.076],
      [0, -0.035, -0.082],
    ],
    0.0025,
    panel,
  )
  ell(lower, 0, -0.229, -0.065, 0.032, 0.016, 0.005, trim, 0, 0, 0, 18)
  ell(lower, 0, -0.229, -0.071, 0.009, 0.009, 0.003, brass, 0, 0, 0, 16)
  // Five-petal embroidery on the sleeve, just above the tab.
  ell(lower, 0, -0.169, -0.069, 0.028, 0.028, 0.006, trim, 0, 0, 0, 24)
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5
    ell(
      lower,
      0.012 * sin(a),
      -0.169 + 0.012 * cos(a),
      -0.074,
      0.0065,
      0.0105,
      0.0022,
      '#ffc9bc',
      0,
      0,
      -a,
      14,
    )
  }
  ell(lower, 0, -0.169, -0.076, 0.004, 0.004, 0.002, brass)
  return { side, upper, lower, ...makeHand(rig, side) }
}

export function trousers({ root, bone, loft, line, curve, ell }, side) {
  const thigh = bone(root),
    shin = bone(root),
    shoe = bone(root)
  loft(
    thigh,
    [
      [-0.477, 0.014, 0.02],
      [-0.447, 0.075, 0.072],
      [-0.417, 0.084, 0.085],
      [-0.376, 0.083, 0.091],
      [-0.308, 0.08, 0.091],
      [-0.163, 0.096, 0.11],
      [-0.026, 0.102, 0.116],
      [0.044, 0.093, 0.102],
      [0.089, 0.027, 0.025],
    ],
    (x, y, z) => (z > 0.06 || side * x < -0.072 ? navy : denim),
    20,
    pleat,
  )
  loft(
    shin,
    [
      [-0.375, 0.06, 0.061],
      [-0.334, 0.066, 0.066],
      [-0.317, 0.069, 0.068],
      [-0.291, 0.064, 0.066],
      [-0.18, 0.079, 0.079],
      [-0.088, 0.079, 0.084],
      [-0.052, 0.076, 0.079],
      [-0.031, 0.084, 0.086],
      [0.002, 0.084, 0.084],
      [0.046, 0.071, 0.07],
      [0.075, 0.017, 0.025],
    ],
    (x, y, z) => (y < -0.345 ? '#647593' : z > 0.04 ? navy : denim),
    20,
    pleat,
  )
  curve(
    thigh,
    [
      [side * 0.095, -0.02, -0.038],
      [side * 0.086, -0.15, -0.05],
      [side * 0.072, -0.31, -0.05],
      [side * 0.073, -0.398, -0.048],
    ],
    0.002,
    '#71819b',
  )
  line(shin, [0, -0.44, 0], [0, -0.324, 0], 0.042, cream, 0.047, 16)
  line(shin, [0, -0.392, 0], [0, -0.38, 0], 0.046, coral, 0.046, 16)
  // Canvas trainers with a gum outsole, toe cap, eyelets and crossed laces.
  const last = (v, a) => {
    v.x *= 1 - 0.088 * cos(a)
  }
  loft(
    shoe,
    [
      [-0.087, 0.01, 0.019, 0, -0.055],
      [-0.086, 0.055, 0.137, 0, -0.058],
      [-0.081, 0.064, 0.148, 0, -0.06],
      [-0.069, 0.065, 0.15, 0, -0.061],
      [-0.064, 0.065, 0.15, 0, -0.061],
      [-0.047, 0.066, 0.15, 0, -0.061],
      [-0.04, 0.063, 0.147, 0, -0.059],
      [-0.022, 0.062, 0.143, 0, -0.055],
      [-0.007, 0.06, 0.135, 0, -0.048],
      [0.005, 0.058, 0.104, 0, -0.024],
      [0.028, 0.055, 0.079, 0, -0.006],
      [0.046, 0.053, 0.071],
      [0.049, 0.04, 0.059],
      [0.028, 0.02, 0.033],
    ],
    (x, y, z) =>
      y < -0.074
        ? '#936349'
        : y < -0.068
          ? trim
          : y < -0.04
            ? cream
            : z < -0.141
              ? '#f9f1dd'
              : y > 0.037
                ? trim
                : '#c6bca4',
    32,
    last,
  )
  for (const d of [-1, 1]) {
    curve(
      shoe,
      [
        [d * 0.057, -0.02, -0.112],
        [d * 0.062, 0.004, -0.064],
        [d * 0.052, 0.018, 0.016],
      ],
      0.011,
      coat,
    )
    curve(
      shoe,
      [
        [d * 0.057, -0.014, -0.124],
        [d * 0.034, 0.024, -0.079],
        [d * 0.032, 0.043, -0.037],
      ],
      0.009,
      cream,
    )
    for (let i = 0; i < 4; i++) {
      const y = 0.009 + i * 0.01,
        z = -0.13 + i * 0.022
      ell(shoe, d * 0.029, y, z, 0.006, 0.004, 0.006, navy)
      line(shoe, [d * 0.029, y + 0.004, z], [-d * 0.029, y + 0.013, z + 0.018], 0.0038, cream)
    }
  }
  ell(shoe, 0, 0.047, -0.054, 0.019, 0.004, 0.012, coral, -0.3)
  return { side, thigh, shin, shoe }
}
