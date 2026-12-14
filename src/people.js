import { residentUmbrella } from './umbrella.js'
import { Color } from 'three'
import { puppet, blink, angle } from './puppet.js'
import { sin, cos, clamp, pi, TAU } from './kit.js'

const ink = '#35283a',
  ivory = '#fff7e7',
  leather = '#653f3c',
  sole = '#38364b',
  gold = '#e9ad57'
const shade = (c, f) => new Color(c).multiplyScalar(f)
function portrait(r, neck, o) {
  const { bone, ell, line, loft, curve } = r
  const { hair, skin, style, hat, specs } = o
  const h = bone(neck, 0, 0.156, 0.008),
    eyes = bone(h, 0, -0.011, 0.132)
  // Taper the jaw and push the bridge of the nose just beyond the eyes.
  loft(
    h,
    [
      [-0.152, 0.012, 0.025, 0, 0.057],
      [-0.141, 0.06, 0.071, 0, 0.045],
      [-0.109, 0.106, 0.102, 0, 0.025],
      [-0.072, 0.139, 0.127, 0, 0.011],
      [-0.012, 0.152, 0.141],
      [0.04, 0.152, 0.144],
      [0.11, 0.133, 0.124],
      [0.148, 0.082, 0.09],
      [0.162, 0.001, 0.001],
    ],
    skin,
    28,
  )
  ell(h, 0, -0.049, 0.139, 0.011, 0.009, 0.01, shade(skin, 0.85))
  curve(
    h,
    [
      [-0.026, -0.083, 0.133],
      [-0.006, -0.089, 0.134],
      [0.011, -0.088, 0.134],
      [0.024, -0.082, 0.131],
    ],
    0.0028,
    '#934950',
    8,
  )
  for (let side of [-1, 1]) {
    const a = side * 0.063
    ell(h, side * 0.146, -0.039, 0, 0.027, 0.04, 0.027, skin)
    ell(h, side * 0.154, -0.039, 0.015, 0.015, 0.025, 0.015, '#e2967e')
    if (style === 'bob' || style === 'bun') ell(h, side * 0.151, -0.078, 0.014, 0.009, 0.012, 0.01, gold)
    const slant = side * 0.42
    ell(eyes, a, 0, -0.002, 0.033, 0.026, 0.009, ivory, 0, slant, 0, 14)
    ell(eyes, a, 0, 0.002, 0.021, 0.027, 0.012, ink, 0, slant, 0, 14)
    ell(eyes, a, -0.006, 0.006, 0.018, 0.019, 0.01, o.iris, 0, slant)
    ell(eyes, a, 0.002, 0.012, 0.011, 0.019, 0.006, '#261c2d', 0, slant)
    ell(eyes, a - 0.006, 0.012, 0.018, 0.006, 0.007, 0.004, '#ffffff')
    ell(eyes, a + 0.007, -0.012, 0.017, 0.003, 0.003, 0.002, '#ffe5c4')
    curve(
      eyes,
      [
        [0.031 * side, 0.01, 0.008],
        [0.058 * side, 0.026, 0.008],
        [0.083 * side, 0.025, -0.006],
        [0.102 * side, 0.016, -0.019],
      ],
      0.0047,
      ink,
      8,
    )
    curve(
      h,
      [
        [0.031 * side, 0.042, 0.142],
        [0.069 * side, 0.048, 0.13],
        [0.099 * side, 0.035, 0.115],
      ],
      0.004,
      hair,
      7,
    )
    ell(h, side * 0.09, -0.052, 0.114, 0.024, 0.009, 0.004, '#f4a090', 0, side * 0.69)
    if (specs) {
      const path = []
      for (let j = 0; j <= 16; j++) {
        const f = (j * TAU) / 16
        path.push([a + 0.048 * cos(f), -0.014 + 0.039 * sin(f), 0.156 - 0.015 * side * cos(f)])
      }
      curve(h, path, 0.0034, ink, 18)
      line(h, [side * 0.11, 0, 0.14], [side * 0.165, -0.007, 0.012], 0.003, ink)
    }
  }
  if (specs) line(h, [-0.016, -0.005, 0.17], [0.016, -0.005, 0.17], 0.003, ink)
  const long = style === 'bob' || style === 'long'
  const back = style === 'long' ? -0.404 : long ? -0.212 : -0.11
  const h2 = shade(hair, 1.34)
  loft(
    h,
    [
      [0, 0.148, 0.147, 0, -0.012],
      [0.062, 0.169, 0.167, 0, -0.01],
      [0.128, 0.151, 0.145, 0, -0.016],
      [0.179, 0.094, 0.1, 0, -0.02],
      [0.198, 0.001, 0.001, 0, -0.02],
    ],
    hair,
    32,
    (p, a, i) => {
      if (!i) p.y = 0.075 - (1 - Math.max(0, cos(a))) * 0.098
    },
  )
  // Overlapping tapered locks frame the ears and curve over the forehead.
  for (let j = -6; j <= 6; j++) {
    const a = j * 0.337 + pi,
      t = sin(a),
      u = cos(a)
    const strand = back + 0.024 * cos(j * 4.4)
    loft(
      h,
      [
        [strand, 0.002, 0.004, t * 0.154, u * 0.14 - 0.018],
        [strand + 0.054, 0.044, 0.037, t * 0.14, u * 0.134 - 0.018],
        [0.018, 0.047, 0.046, t * 0.135, u * 0.132 - 0.022],
        [0.119, 0.038, 0.041, t * 0.116, u * 0.098 - 0.02],
        [0.172, 0.008, 0.006, t * 0.054, u * 0.04],
      ],
      j % 3 === 0 ? h2 : hair,
      8,
    )
  }
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.332 + 0.135,
      t = sin(a),
      u = cos(a)
    const tip =
      (style === 'short' ? 0.075 : 0.062) + 0.019 * cos(4.8 * j) - 0.058 * (Math.abs(j) / 3) ** 3
    loft(
      h,
      [
        [tip, 0.003, 0.003, 0.153 * t - 0.027, 0.167 * u],
        [tip + 0.034, 0.035, 0.021, 0.152 * t, 0.163 * u],
        [0.146, 0.048, 0.035, 0.111 * t, 0.103 * u],
        [0.18, 0.012, 0.018, 0.046 * t, 0.029],
      ],
      j % 3 === 1 ? h2 : hair,
      9,
    )
  }
  if (style === 'bun' || style === 'pony') {
    ell(h, 0, 0.105, -0.155, 0.087, 0.09, 0.077, o.trim)
    ell(h, 0, 0.139, -0.194, 0.099, 0.105, 0.094, hair)
    if (style === 'pony') ell(h, 0, -0.031, -0.226, 0.087, 0.205, 0.079, hair, 0.15)
  }
  if (style === 'bob' || style === 'long') {
    for (let j = 0; j < 5; j++)
      ell(
        h,
        -0.139 + 0.018 * sin((j * TAU) / 5),
        0.037 + 0.018 * cos((j * TAU) / 5),
        0.124,
        0.011,
        0.016,
        0.009,
        '#ffb9c6',
        0,
        -0.39,
        (-j * TAU) / 5,
        8,
      )
    ell(h, -0.14, 0.037, 0.135, 0.009, 0.009, 0.008, gold)
  }
  if (hat) {
    const straw = hat === 'straw',
      base = straw ? '#edc47f' : o.coat
    ell(h, 0, 0.13, -0.009, 0.186, 0.113, 0.174, base, 0, 0, 0, 20)
    ell(
      h,
      0,
      0.115,
      straw ? -0.012 : 0.148,
      straw ? 0.292 : 0.149,
      0.014,
      straw ? 0.275 : 0.125,
      base,
      0.035,
      0,
      0,
      24,
    )
    loft(
      h,
      [
        [0.118, 0.187, 0.176, 0, -0.01],
        [0.15, 0.185, 0.174, 0, -0.01],
      ],
      straw ? o.trim : shade(base, 0.62),
      24,
    )
    if (!straw) ell(h, 0, 0.16, 0.162, 0.023, 0.019, 0.008, ivory)
  }
  return { h, eyes }
}

export function resident(o) {
  const r = puppet(),
    { root, bone, box, ell, loft, line, curve, done } = r
  const { skin, coat, pants, trim, bag, skirt, clerk } = o
  const hips = bone(root, 0, 0.827, 0),
    chest = bone(hips, 0, 0.075, 0),
    neck = bone(chest, 0, 0.432, 0)
  const { h, eyes } = portrait(r, neck, o)
  const legs = [],
    arms = []
  line(chest, [0, 0.363, 0], [0, 0.489, 0.01], 0.066, skin, 0.058, 12)
  loft(
    chest,
    [
      [-0.13, 0.162, 0.115],
      [-0.118, 0.197, 0.126],
      [0.045, 0.166, 0.107],
      [0.186, 0.169, 0.106, 0, 0.01],
      [0.315, 0.205, 0.119],
      [0.363, 0.202, 0.094],
      [0.397, 0.118, 0.079],
      [0.41, 0.068, 0.066],
    ],
    coat,
    22,
  )
  ell(hips, 0, -0.011, 0, 0.173, 0.113, 0.105, pants)
  const seam = shade(coat, 0.72)
  const hem = bone(hips)
  if (skirt) {
    hips.second = hem
    hips.blend = (p) => clamp((hips.origin.y - p.y - 0.095) / 0.192, 0, 1)
    loft(
      hips,
      [
        [-0.319, 0.267, 0.218],
        [-0.294, 0.267, 0.21],
        [-0.153, 0.212, 0.145],
        [-0.104, 0.186, 0.11],
        [0.02, 0.152, 0.093],
      ],
      (x, y, z, i) => (i % 3 === 0 ? shade(pants, 0.74) : pants),
      42,
      (v, a, i) => {
        const f = 1 + 0.038 * cos(14 * a)
        v.x *= f
        v.z *= f
        if (i === 0) v.y += 0.005 * sin(7 * a)
      },
    )
    hips.blend = null
  }
  for (let s of [-1, 1]) {
    const thigh = bone(hips, 0.095 * s, -0.009, 0),
      shin = bone(thigh, 0, -0.369, 0),
      foot = bone(shin, 0, -0.369, 0)
    legs.push({ thigh, shin, foot, s })
    if (!skirt) {
      loft(
        thigh,
        [
          [-0.413, 0.023, 0.026],
          [-0.375, 0.079, 0.082],
          [-0.323, 0.082, 0.089],
          [-0.128, 0.087, 0.099],
          [-0.016, 0.091, 0.105],
          [0.026, 0.088, 0.081],
        ],
        pants,
        12,
      )
      loft(
        shin,
        [
          [-0.328, 0.067, 0.071],
          [-0.297, 0.072, 0.077],
          [-0.26, 0.068, 0.069],
          [-0.122, 0.084, 0.089, 0, -0.01],
          [0.026, 0.08, 0.082],
        ],
        pants,
        12,
      )
    } else {
      line(thigh, [0, -0.15, 0], [0, -0.38, 0], 0.062, skin, 0.057, 12)
      ell(shin, 0, 0, 0, 0.059, 0.063, 0.06, skin)
      loft(
        shin,
        [
          [-0.341, 0.04, 0.043],
          [-0.244, 0.045, 0.048],
          [-0.118, 0.064, 0.066, 0, -0.008],
          [-0.06, 0.059, 0.06],
          [0.003, 0.057, 0.059],
        ],
        skin,
      )
    }
    line(shin, [0, -0.37, 0], [0, skirt ? -0.169 : -0.298, 0], 0.047, ivory, skirt ? 0.066 : 0.061, 12)
    if (skirt) line(shin, [0, -0.196, 0], [0, -0.182, 0], 0.066, trim, 0.066, 12)
    const shoe = skirt || clerk ? leather : shade(coat, 0.52)
    box(foot, 0, -0.061, 0.041, 0.134, 0.04, 0.251, skirt ? sole : ivory, 0, 0, 0, true)
    ell(foot, 0, -0.024, 0.041, 0.069, 0.059, 0.128, shoe, 0, 0, 0, 12)
    box(foot, 0, 0.002, -0.014, 0.124, 0.074, 0.119, shoe, 0, 0, 0, true)
    for (let k = 0; k < 3; k++)
      box(foot, 0, 0.028 - 0.006 * k, 0.068 + 0.018 * k, 0.064, 0.009, 0.009, skirt ? gold : ivory, 0.25)
    const arm = bone(chest, 0.201 * s, 0.31, 0),
      elbow = bone(arm, 0, -0.257, 0),
      hand = bone(elbow, 0, -0.229, 0)
    arms.push({ arm, elbow, hand, s })
    ell(arm, 0, 0, 0, 0.071, 0.067, 0.082, coat)
    loft(
      arm,
      [
        [-0.302, 0.043, 0.044],
        [-0.263, 0.062, 0.068],
        [-0.108, 0.068, 0.076],
        [0, 0.071, 0.081],
      ],
      coat,
      12,
    )
    loft(
      elbow,
      [
        [-0.23, 0.041, 0.042],
        [-0.214, 0.056, 0.06],
        [-0.196, 0.058, 0.062],
        [-0.184, 0.055, 0.058],
        [-0.084, 0.066, 0.074],
        [0.007, 0.061, 0.064],
        [0.053, 0.031, 0.037],
      ],
      coat,
      12,
    )
    line(elbow, [0, -0.222, 0], [0, -0.18, 0], 0.056, seam, 0.059, 12)
    line(elbow, [0, -0.208, 0], [0, -0.198, 0], 0.058, trim, 0.059, 12)
    ell(hand, 0, -0.047, 0, 0.038, 0.068, 0.046, skin)
    ell(hand, -0.024 * s, -0.037, 0.037, 0.021, 0.035, 0.018, skin, -0.34)
    for (let j = 0; j < 3; j++)
      ell(hand, 0.005 * s, -0.088, 0.026 - j * 0.027, 0.027, 0.026, 0.014, skin, 0, 0, 0, 7)
    box(chest, s * 0.071, 0.359, 0.081, 0.119, 0.073, 0.032, ivory, 0.2, 0, s * 0.56)
    if (bag === 'pack')
      curve(
        chest,
        [
          [s * 0.138, 0.042, -0.119],
          [s * 0.154, 0.231, 0.088],
          [s * 0.142, 0.375, 0.061],
          [s * 0.144, 0.383, -0.051],
          [s * 0.151, 0.321, -0.137],
        ],
        0.019,
        leather,
        10,
      )
  }
  if (clerk) {
    loft(
      chest,
      [
        [-0.175, 0.207, 0.145],
        [0.011, 0.194, 0.129],
        [0.206, 0.18, 0.126],
        [0.283, 0.192, 0.126],
      ],
      '#007969',
      20,
    )
    for (let s of [-1, 1])
      box(chest, s * 0.135, 0.315, 0.103, 0.035, 0.135, 0.021, '#007969', 0, 0, s * 0.1)
    box(chest, 0, -0.019, 0.128, 0.234, 0.132, 0.023, '#11645c')
    box(chest, 0, 0.044, 0.143, 0.239, 0.013, 0.009, '#ff8c47')
    box(chest, -0.072, 0.21, 0.133, 0.113, 0.055, 0.01, ivory)
    box(chest, -0.071, 0.21, 0.14, 0.065, 0.009, 0.003, ink)
  } else {
    curve(
      chest,
      [
        [0, 0.29, 0.122],
        [0, 0.157, 0.121],
        [0, 0.052, 0.107],
        [0, -0.116, 0.127],
      ],
      0.005,
      seam,
    )
    for (let i = 0; i < 5; i++)
      ell(
        chest,
        0.006,
        0.269 - 0.084 * i,
        0.128 - 0.014 * sin((pi * i) / 4),
        0.011,
        0.011,
        0.007,
        gold,
        0,
        0,
        0,
        7,
      )
    for (let s of [-1, 1])
      box(chest, s * 0.102, -0.006, 0.099, 0.086, 0.018, 0.014, seam, 0, s * 0.38, s * 0.42)
  }
  if (skirt || o.style === 'pony') {
    for (let s of [-1, 1]) ell(chest, s * 0.037, 0.333, 0.129, 0.052, 0.034, 0.024, trim, 0, 0, s * 0.55)
    ell(chest, 0, 0.331, 0.143, 0.023, 0.022, 0.022, trim)
    box(chest, 0.01, 0.289, 0.135, 0.032, 0.091, 0.015, trim, 0, 0, 0.26)
  } else if (o.specs || clerk) {
    box(chest, 0, 0.344, 0.107, 0.047, 0.049, 0.027, trim)
    box(chest, 0, 0.264, 0.122, 0.049, 0.128, 0.01, trim)
  }
  if (bag === 'pack') {
    box(chest, 0, 0.165, -0.163, 0.324, 0.381, 0.158, leather, 0, 0, 0, true)
    box(chest, 0, 0.113, -0.249, 0.262, 0.152, 0.057, shade(leather, 1.35), 0, 0, 0, true)
    box(chest, 0, 0.162, -0.281, 0.222, 0.008, 0.008, gold)
    curve(
      chest,
      [
        [-0.067, 0.348, -0.157],
        [0, 0.408, -0.152],
        [0.066, 0.348, -0.157],
      ],
      0.012,
      leather,
    )
  }
  const carry = bone(arms[0].hand, -0.039, -0.061, 0.001)
  if (bag === 'tote' || bag === 'case') {
    const cloth = bag === 'tote' ? '#f3e4bf' : '#484559'
    curve(
      carry,
      [
        [0, -0.135, -0.083],
        [0, 0, -0.059],
        [0, 0, 0.059],
        [0, -0.135, 0.083],
      ],
      0.012,
      cloth,
    )
    box(carry, 0, -0.25, 0, 0.122, 0.287, 0.296, cloth, 0, 0, 0, true)
    for (let j = 0; j < 5; j++)
      ell(
        carry,
        -0.063,
        -0.247 + 0.038 * cos((j * TAU) / 5),
        0.038 * sin((j * TAU) / 5),
        0.005,
        0.026,
        0.023,
        trim,
        0,
        0,
        0,
        7,
      )
    box(carry, 0, -0.355, 0, 0.126, 0.043, 0.296, shade(cloth, 0.65))
  }
  const body = done(o.size)
  const umbrella = residentUmbrella(body, arms.find((a) => a.s === 1).hand, o.rainColor)
  function pose(f, s) {
    const w = f.walk,
      step = f.phase,
      t = s.t + o.offset
    const turn = angle(Math.atan2(s.x - f.x, s.z - f.z) - f.yaw)
    const greet = f.talk > s.t,
      look = Math.abs(turn) < 1.48 && Math.hypot(f.x - s.x, f.z - s.z) < 3.05
    const wave = greet ? Math.min(1, (f.talk - s.t) * 4, (s.t - f.since) * 4) : 0
    body.position.set(f.x, f.y, f.z)
    body.rotation.y = f.yaw
    hips.position.y = 0.827 + 0.014 * w * (1 - cos(step * 2)) - 0.044 * w
    if (skirt) {
      hem.scale.z = 1 + 0.55 * w
      hem.position.z = w * (0.056 + 0.029 * sin(step) ** 2)
    }
    chest.rotation.y = 0.101 * w * sin(step)
    chest.rotation.z = 0.022 * w * sin(step)
    chest.rotation.x =
      0.022 * w +
      0.014 * sin(t * 2.54) +
      (clerk ? 0.24 : 0) * wave +
      (f.activity === '参拜' ? 0.28 * Math.max(0, sin(t * 2.4)) : 0)
    h.rotation.y = look ? clamp(turn, -0.86, 0.86) : 0.185 * sin(t * 0.95) + 0.09 * cos(t * 0.42)
    h.rotation.x =
      (look ? clamp((f.y + 1.48 * o.size - s.eye) * 0.52, -0.38, 0.32) : 0.018) +
      0.024 * sin(t * 2) +
      0.08 * wave * sin(6 * t) +
      (f.activity === '挑选商品' ? 0.27 : 0)
    h.rotation.z = 0.038 * sin(0.97 * t) + wave * 0.068
    eyes.scale.y = blink(t, 3.96)
    if (f.sitting) {
      hips.position.y = 0.5
      for (const { thigh, shin, foot, s: side } of legs) {
        thigh.rotation.x = -1.46
        thigh.rotation.z = side * 0.05
        shin.rotation.x = 1.52
        foot.rotation.x = -0.06
      }
    }
    if (o.passenger) {
      hips.position.y = 0
      const sway = s.quietMotion || !s.rail.travel ? 0 : 0.034 * sin(s.t * 3.41 + o.offset * 0.05)
      chest.rotation.z = sway
      chest.rotation.x += 0.062
      h.rotation.z -= sway * 0.6
      for (const { thigh, shin, foot, s: side } of legs) {
        thigh.rotation.x = -1.467
        thigh.rotation.z = side * 0.025
        shin.rotation.x = 1.46 + side * 0.12
        foot.rotation.x = -thigh.rotation.x - shin.rotation.x
      }
      for (const { arm, elbow, s: side } of arms) {
        arm.rotation.x = -0.15
        arm.rotation.z = side * 0.091
        elbow.rotation.x = -1.37
        elbow.rotation.z = -side * 0.39
      }
      return
    }
    if (!f.sitting)
      for (const { thigh, shin, foot, s: side } of legs) {
        const a = step + (side === 1 ? 0 : pi),
          rise = Math.max(0, -sin(a))
        const z = 0.231 * cos(a) * w,
          drop = hips.position.y - 0.089 - 0.09 * rise * w
        const k = Math.acos(clamp(Math.hypot(z, drop) / 0.738, 0, 1))
        thigh.rotation.x = -Math.atan2(z, drop) - k
        shin.rotation.x = k * 2
        foot.rotation.x = -thigh.rotation.x - shin.rotation.x + 0.2 * rise * w
      }
    for (const { arm, elbow, hand, s: side } of arms) {
      const raised = side === 1 && !clerk ? wave * (1 - f.canopy) : 0
      const browsing =
        side === 1 && (f.activity === '挑选商品' || f.activity === '整理热食') && !greet
          ? 0.525 + 0.23 * sin(t * 2.34)
          : 0
      const swing = side * 0.43 * cos(step) * w * (side < 0 && bag ? 0.49 : 1)
      arm.rotation.x = swing - 0.02 - 0.27 * raised - browsing
      arm.rotation.z =
        side * (0.089 + 0.016 * cos(2 * t) + raised * 0.8 + (side === -1 && bag ? 0.09 : 0))
      elbow.rotation.x = -0.13 - 0.14 * w - browsing - 0.39 * raised
      elbow.rotation.z = raised * (1.86 + 0.29 * sin(t * 10))
      hand.rotation.z = 0.24 * raised * cos(10 * t)
      if (side === 1 && f.canopy > 0) {
        arm.rotation.x += (-0.246 - arm.rotation.x) * f.canopy
        elbow.rotation.x += (-1.984 - elbow.rotation.x) * f.canopy
        elbow.rotation.z *= 1 - f.canopy
        arm.rotation.z += (0.14 - arm.rotation.z) * f.canopy
      }
      if (side === -1) {
        carry.rotation.x = -arm.rotation.x - elbow.rotation.x
        carry.rotation.z = -arm.rotation.z
      }
    }
    umbrella(f)
  }
  return { body, pose }
}
