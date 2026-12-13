import * as T from 'three'
import { V, mix } from './kit.js'

const skin = '#efb492',
  light = '#ffd2b0',
  rose = '#e6a082',
  nail = '#ffd2bc'
const forward = V(0, 0, -1)

// The palm's origin sits on the centre line of the handle. Local -Z points
// along an extended finger, +Y is the thumb side, and +X is the right knuckle.
export function makeHand(rig, side) {
  const { root, bone, ell, loft } = rig
  const palm = bone(root)
  const wrist = V(side * 0.036, -0.009, 0.099)
  function along(v) {
    const z = v.z
    v.z = -v.y
    v.y = z
  }
  loft(
    palm,
    [
      [-0.154, 0.002, 0.002, side * 0.038, -0.012],
      [-0.128, 0.036, 0.041, side * 0.038, -0.011],
      [-0.1, 0.028, 0.035, side * 0.036, -0.009],
      [-0.081, 0.025, 0.034, side * 0.035, -0.006],
      [-0.058, 0.024, 0.04, side * 0.034, -0.003],
      [-0.037, 0.022, 0.045, side * 0.034],
      [-0.012, 0.018, 0.046, side * 0.034],
      [0.002, 0.016, 0.043, side * 0.032],
      [0.012, 0.012, 0.039, side * 0.031],
      [0.019, 0.001, 0.022, side * 0.028],
    ],
    (x, y, z) => (side * x < 0.019 || y < -0.032 ? rose : skin),
    24,
    along,
  )
  ell(palm, side * 0.024, 0.016, 0.052, 0.018, 0.025, 0.032, skin, 0.22, side * 0.33, 0, 22)

  // Each ring at a knuckle mixes two bones. A closed grip and a resting
  // hand thus share a continuous surface all the way to the fingertips.
  function digit(x, y, z, width, lengths, thumb = false) {
    const [a, b, c] = lengths
    const base = bone(palm, side * x, y, z)
    const mid = bone(base, 0, 0, -a),
      tip = bone(mid, 0, 0, -b)
    const h = a + b,
      end = h + c
    const rings = [
      [-width * 1.4, 0.39],
      [-width * 0.72, 1.04],
      [0, 1.1],
      [a * 0.43, 1.04],
      [a - width * 0.6, 0.97],
      [a, 1.01],
      [a + width * 0.6, 0.96],
      [a + b * 0.56, 0.9],
      [h - width * 0.44, 0.87],
      [h, 0.92],
      [h + width * 0.44, 0.89],
      [end - width * 0.85, 0.87],
      [end - width * 0.44, 0.77],
      [end - width * 0.14, 0.5],
      [end, 0.04],
    ]
    const bindings = rings.map(([d]) =>
      d < a + b * 0.5
        ? [base, mid, T.MathUtils.smoothstep(d, a - width, a + width)]
        : [mid, tip, T.MathUtils.smoothstep(d, h - width, h + width)],
    )
    loft(
      base,
      rings.map(([d, k]) => [d, k * width * 0.96, k * width]),
      (x, y, z, i) => {
        const row = Math.floor(i / 14)
        if (row >= 12) return '#f3ad93'
        if (row === 5 || row === 9) return side * x < 0 ? '#c47e67' : '#eaa887'
        return side * x < -0.002 ? rose : side * x > 0.006 ? '#f6be9e' : skin
      },
      14,
      along,
      (i) => bindings[i],
    )
    // A curved nail bed and a very fine lighter free edge.
    const n = thumb ? -side : side
    ell(
      tip,
      n * width * 0.781,
      0,
      -c * 0.566,
      width * 0.135,
      width * 0.592,
      c * 0.315,
      nail,
      0,
      0,
      0,
      14,
    )
    ell(
      tip,
      n * width * 0.758,
      0,
      -c * 0.813,
      width * 0.09,
      width * 0.437,
      c * 0.076,
      light,
      0,
      0,
      0,
      12,
    )
    return { base, mid, tip }
  }
  const fingers = [
    digit(0.03, 0.032, -0.005, 0.0116, [0.038, 0.025, 0.021]),
    digit(0.032, 0.01, -0.009, 0.0116, [0.041, 0.027, 0.021]),
    digit(0.032, -0.012, -0.006, 0.011, [0.037, 0.026, 0.02]),
    digit(0.028, -0.032, -0.005, 0.0098, [0.032, 0.024, 0.019]),
  ]
  const thumb = digit(0.021, 0.015, 0.064, 0.0145, [0.035, 0.032, 0.025], true)
  const align = (x, y, z) =>
    new T.Quaternion().setFromUnitVectors(forward, V(x * side, y, z).normalize())
  function thumbPose(a, b, c) {
    return [a, a.clone().invert().multiply(b), b.clone().invert().multiply(c)]
  }
  const loose = thumbPose(
    align(-0.016, 0.026, -0.017),
    align(-0.01, 0.015, -0.026),
    align(0, 0.004, -0.025),
  )
  const clasp = thumbPose(
    align(-0.022, 0.022, -0.016),
    align(-0.025, -0.002, -0.02),
    align(-0.012, -0.016, -0.016),
  )
  function pose(grip, flatten) {
    const ease = 1 - flatten * 0.84
    for (let i = 0; i < 4; i++) {
      const { base, mid, tip } = fingers[i]
      base.rotation.set(
        (1.4 - i) * 0.055 * (1 - grip),
        side * mix((0.17 + i * 0.065) * ease, [0.76, 0.84, 0.82, 0.78][i], grip),
        0,
      )
      mid.rotation.y = side * mix((0.33 + i * 0.087) * ease, [1.21, 1.21, 1.15, 1.14][i], grip)
      tip.rotation.y = side * mix(0.24 * ease, [0.82, 0.86, 0.76, 0.7][i], grip)
    }
    thumb.base.quaternion.slerpQuaternions(loose[0], clasp[0], grip)
    thumb.mid.quaternion.slerpQuaternions(loose[1], clasp[1], grip)
    thumb.tip.quaternion.slerpQuaternions(loose[2], clasp[2], grip)
  }
  return { palm, wrist, pose }
}
