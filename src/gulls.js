import * as T from 'three'
import { scene, sin, cos, pi, clamp, smallDevice } from './kit.js'

// Nose along -Z. Sweep elliptical sections along the body and from each
// shoulder to the wingtip. The cross sections give the wings camber even in profile.
function gullGeometry() {
  const vertices = [],
    colors = [],
    indices = [],
    wings = []
  const white = '#fffdf4',
    silver = '#b4c5d7',
    slate = '#43556e',
    ink = '#233148'
  const color = new T.Color(),
    shade = new T.Color()
  function loft(sections, side = 0, n = 8) {
    const start = vertices.length / 3
    for (let j = 0; j < sections.length; j++) {
      const [along, y, center, width, height, top, bottom = top] = sections[j]
      for (let i = 0; i < n; i++) {
        const angle = (2 * pi * i) / n,
          v = sin(angle),
          u = cos(angle)
        const r = center + u * width
        const h = y + height * v + (side ? 0.012 * (1 - u * u) : 0)
        if (side) vertices.push(along * side, h, r)
        else vertices.push(r, h, along)
        color.set(top).lerp(shade.set(bottom), clamp(0.45 - v * 1.5, 0, 1))
        colors.push(color.r, color.g, color.b)
        wings.push(side)
        if (j) {
          const a = start + (j - 1) * n + i,
            b = start + (j - 1) * n + ((i + 1) % n)
          if (side === 1) indices.push(a, a + n, b, b, a + n, b + n)
          else indices.push(a, b, a + n, b, b + n, a + n)
        }
      }
    }
  }
  // Continuous throat, breast, mantle and rump.
  loft(
    [
      [-0.302, 0.075, 0, 0.006, 0.011, white],
      [-0.285, 0.079, 0, 0.046, 0.049, white],
      [-0.247, 0.084, 0, 0.069, 0.068, white],
      [-0.208, 0.081, 0, 0.073, 0.071, white],
      [-0.17, 0.056, 0, 0.064, 0.066, white],
      [-0.119, 0.014, 0, 0.079, 0.083, white],
      [-0.049, -0.003, 0, 0.101, 0.095, silver, white],
      [0.041, -0.009, 0, 0.098, 0.091, silver, white],
      [0.126, -0.005, 0, 0.071, 0.066, silver, white],
      [0.211, 0.008, 0, 0.042, 0.031, white],
      [0.25, 0.012, 0, 0, 0, white],
    ],
    0,
    16,
  )
  loft([
    [-0.397, 0.042, 0, 0, 0, '#c7812a'],
    [-0.386, 0.057, 0, 0.011, 0.013, '#ffb22c', '#d25518'],
    [-0.37, 0.064, 0, 0.015, 0.018, '#ffbf2f', '#f3781a'],
    [-0.336, 0.067, 0, 0.017, 0.015, '#ffbf27'],
    [-0.284, 0.074, 0, 0.024, 0.023, '#ffce49'],
  ])
  for (let j = -3; j <= 3; j++) {
    loft(
      [
        [0.139, 0.008, j * 0.005, 0.016, 0.008, white],
        [0.262, 0.008, j * 0.023, 0.026, 0.011, white],
        [0.35 - j * j * 0.001, 0.023, j * 0.032, 0.018, 0.005, white],
        [0.364 - j * j * 0.001, 0.024, j * 0.032, 0, 0, white],
      ],
      0,
      6,
    )
  }
  for (const k of [-1, 1]) {
    loft([
      [-0.27, 0.093, k * 0.062, 0, 0, ink],
      [-0.265, 0.094, k * 0.065, 0.005, 0.009, ink],
      [-0.258, 0.094, k * 0.066, 0.009, 0.011, '#171c26'],
      [-0.251, 0.094, k * 0.067, 0.006, 0.009, '#171c26'],
      [-0.246, 0.095, k * 0.068, 0, 0, ink],
    ])
    loft(
      [
        [0.087, -0.042, k * 0.035, 0.012, 0.008, '#c59357'],
        [0.211, -0.031, k * 0.038, 0.009, 0.006, '#e3a858'],
        [0.246, -0.023, k * 0.04, 0, 0, '#b9783a'],
      ],
      0,
      5,
    )
    loft(
      [
        [0.045, 0.018, 0.02, 0.103, 0.038, silver, white],
        [0.108, 0.038, 0.026, 0.123, 0.032, silver, white],
        [0.207, 0.074, 0.015, 0.131, 0.027, silver, white],
        [0.32, 0.105, -0.009, 0.133, 0.024, silver, white],
        [0.412, 0.114, -0.022, 0.139, 0.019, '#cbd6e3', white],
        [0.49, 0.099, -0.005, 0.126, 0.015, '#b8cde0', white],
        [0.576, 0.066, 0.037, 0.113, 0.012, '#a2b8d0', '#d1dbe6'],
        [0.65, 0.037, 0.087, 0.092, 0.009, slate, '#8391a1'],
        [0.706, 0.012, 0.121, 0.056, 0.006, ink, slate],
        [0.75, -0.002, 0.134, 0, 0, ink],
      ],
      k,
      10,
    )
    // Overlapping flight feathers: dark primaries with a small white mirror.
    for (let j = 0; j < 6; j++) {
      const end = 0.827 - 0.032 * j,
        sweep = 0.169 + 0.011 * j
      loft(
        [
          [0.414, 0.108, -0.044 + 0.024 * j, 0.023, 0.006, silver, white],
          [0.562, 0.063, 0.005 + 0.022 * j, 0.038, 0.009, silver, '#e4eaf2'],
          [end - 0.108, 0.026 + 0.009 * j, sweep - 0.092, 0.034, 0.008, slate, '#8a9bad'],
          [end - 0.05, 0.012 + 0.01 * j, sweep - 0.042, 0.026, 0.007, ink, slate],
          [end - 0.026, 0.006 + 0.011 * j, sweep - 0.014, 0.016, 0.005, j < 2 ? white : ink],
          [end, 0.011 * j, sweep, 0, 0, ink],
        ],
        k,
        6,
      )
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute('wing', new T.Float32BufferAttribute(wings, 1))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function plumage() {
  const mat = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0x191e26 })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      `
    attribute float wing;
    attribute vec2 flap;
    mat2 bend(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
    ` + shader.vertexShader
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <beginnormal_vertex>',
        `
      #include <beginnormal_vertex>
      float wrist=wing*flap.y*smoothstep(.38,.56,abs(position.x));
      mat2 proximal=bend(flap.x*wing), distal=bend(wrist);
      objectNormal.xy=proximal*distal*objectNormal.xy;
    `,
      )
      .replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec2 joint=vec2(.415*wing,.115);
      vec2 shoulder=vec2(.053*wing,.02);
      transformed.xy=joint+distal*(transformed.xy-joint);
      transformed.xy=shoulder+proximal*(transformed.xy-shoulder);
    `,
      )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
        float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        outgoingLight+=diffuseColor.rgb*(.09+.30*rim*rim)*vec3(1.,.90,.78);
        #include <opaque_fragment>
      `,
    )
  }
  return mat
}

// Closest pass, distance from the rail, flight level and longitudinal drift.
const formation = [
  [542, 12, 3.6, 0.23],
  [577, 8, 1.45, 0.27],
  [613, 15, 3, 0.29],
  [635, 7.7, 2.1, 0.21],
  [667, 11, 1.25, 0.32],
  [698, 8.4, 2.9, 0.2],
  [716, 17, 4.7, 0.31],
  [658, 23, 6.2, 0.26],
]
export function gulls() {
  const count = smallDevice ? 6 : 10
  const g = gullGeometry()
  const flap = new T.InstancedBufferAttribute(new Float32Array(2 * count), 2)
  flap.setUsage(T.DynamicDrawUsage)
  g.setAttribute('flap', flap)
  const flock = new T.InstancedMesh(g, plumage(), count)
  flock.frustumCulled = false
  flock.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(flock)
  const bird = new T.Object3D()
  return (s) => {
    const e = s.express
    const bridge = e?.line === 3 && e.d > 380 && e.d < 864
    const t = s.t
    const land = !s.region && (!e || e.d < 140)
    const light = 1 - T.MathUtils.smoothstep(s.night, 0.56, 0.84)
    const weather = 1 - T.MathUtils.smoothstep(s.rain, 0.24, 0.76)
    flock.visible = (bridge || land) && light * weather > 0
    if (!flock.visible) return
    flock.count = bridge ? Math.min(count, formation.length) : count
    for (let i = 0; i < flock.count; i++) {
      const phase = t * (0.82 + 0.03 * i) + i * 2.38
      let size = 1
      if (bridge) {
        const [pass, range, altitude, drift] = formation[i]
        const u = e.d - pass - (e.event - 1) * 9
        const span = Math.abs(u)
        const bank = 0.26 * sin(phase * 0.61) + 0.15 * cos(phase * 0.35)
        // A train overtakes a slower flock. All paths stay seaward of the pylons.
        const radius = range + 0.00126 * u * u + 1.05 * sin(0.43 * phase)
        const forward = e.dir === -1 ? 0 : pi
        bird.position.set(
          5.73 - radius,
          altitude + 0.68 * cos(0.66 * phase) + 0.025 * span,
          s.rail.z + u * drift + 1.11 * cos(0.32 * phase),
        )
        bird.rotation.set(
          0.068 * sin(phase * 0.66),
          forward - 0.31 * sin(0.37 * phase) + 0.0032 * u,
          bank,
          'YXZ',
        )
        size = (1 - T.MathUtils.smoothstep(span, 98, 149)) * (0.94 + 0.09 * sin(i * 7.13))
      } else {
        const q = t * 0.106 + i * 0.63
        bird.position.set(
          6 + 33 * sin(q) + 3 * sin(i),
          12 + 1.94 * sin(q * 1.53) + i * 0.47,
          -68 + 16 * cos(q) + i * 0.95,
        )
        bird.rotation.set(
          0.048 * cos(q),
          Math.atan2(-33 * cos(q), 16 * sin(q)),
          0.33 * sin(q + 0.85),
          'YXZ',
        )
        size = 1 - T.MathUtils.smoothstep(e?.d || 0, 86, 140)
      }
      // A few beats followed by long glides. The wrist trails the shoulder.
      const effort = T.MathUtils.smoothstep(sin(phase * 1.31), 0.04, 0.84)
      const stroke = t * (13.4 + 0.24 * i) + i * 2.63
      flap.setXY(
        i,
        0.025 + 0.072 * sin(phase) + 0.51 * effort * sin(stroke),
        0.088 * cos(phase) - 0.36 * effort * cos(stroke - 0.35),
      )
      bird.scale.setScalar(Math.max(0.0001, size * light * weather))
      bird.updateMatrix()
      flock.setMatrixAt(i, bird.matrix)
    }
    flap.needsUpdate = flock.instanceMatrix.needsUpdate = true
  }
}
