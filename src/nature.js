import * as T from 'three'
import {
  lump,
  rod,
  plane,
  tube,
  shade,
  collider,
  rnd,
  pick,
  cos,
  sin,
  pi,
  TAU,
  at,
  texture,
  canvas,
  scene,
  detail,
  glowMat,
  clamp,
} from './kit.js'
function foliage(isPink) {
  const map = texture(
    canvas(384, 384, (c, w, h) => {
      function petal(x, y, r, col) {
        c.beginPath()
        c.fillStyle = col
        c.ellipse(x, y, r, r * rnd(0.45, 1.05), rnd(0, pi), 0, TAU)
        c.fill()
      }
      const shades = isPink
        ? ['#ffbed1', '#ffc9d9', '#ffe0ec', '#fff3f3', '#ffdeeb']
        : ['#739354', '#94b857', '#b9d760', '#e6eb8b', '#acd866']
      for (let j = 0; j < 135; j++) {
        const a = rnd(0, TAU),
          rr = 145 * Math.sqrt(rnd()),
          x = 192 + cos(a) * rr,
          y = 192 + sin(a) * rr * 0.86
        const idx = Math.round(rnd(0.1, 1.3) + (330 - y) / 270)
        let radius = rnd(15, 42)
        if (rr < 113) petal(x, y, radius, shades[0])
        for (let i = 0; i < 46; i++) {
          let k = rnd(0, TAU),
            q = Math.sqrt(rnd()) * radius
          let xx = x + q * cos(k),
            yy = y + q * sin(k)
          let col =
            shades[clamp(idx + (yy < y ? 1 : 0) + (rnd() < 0.23 ? 1 : 0) - (rnd() < 0.2 ? 1 : 0), 0, 4)]
          petal(xx, yy, rnd(2, 7), col)
          if (isPink && rnd() < 0.18) {
            for (let m = 0; m < 5; m++)
              petal(xx + cos(m * 1.257) * 4, yy + sin(m * 1.257) * 4, 3.3, '#fff4f8')
            petal(xx, yy, 2.4, '#fa99ac')
          }
        }
      }
    }),
  )
  map.anisotropy = 1
  const m = glowMat(0.22, 0.055, { map, alphaTest: 0.43, side: T.DoubleSide })
  m.userData.tuft = true
  const base = m.onBeforeCompile
  m.onBeforeCompile = (s) => {
    base(s)
    s.vertexShader = s.vertexShader.replace(
      '#include <defaultnormal_vertex>',
      '#include <defaultnormal_vertex>\ntransformedNormal = (viewMatrix * vec4(normalize(normal*0.38 + vec3(0.,1.,0.)),0.)).xyz;',
    )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal *= faceDirection;',
    )
  }
  return m
}
const bloom = foliage(true),
  leaves = foliage(false)
export const trees = []
export function tree(x, z, size = 1, pink = true, base = 0) {
  trees.push({ x, z, size, pink })
  const trunk = pick(['#51383c', '#5b4240', '#503c3b', '#684642'])
  const m = pink ? bloom : leaves
  const shadeColors = pink
    ? ['#d6759e', '#f69cbd', '#ffbad3', '#ffe4ef', '#fff7f9']
    : ['#4a7151', '#7ca860', '#aacc77', '#d5ef9f', '#e0ffb3']
  at(x, base, z, rnd(-0.1, 0.1), () => {
    let s = size
    shade(0, 0, s * 2.9, s * 2.55, 0.029)
    collider(0, 0, 0.48 * s, 0.48 * s, 'tree')
    for (let i = 0; i < 6; i++)
      rod([0, 0.53 * s, 0], [cos(i) * 0.56 * s, 0, sin(i) * 0.56 * s], 0.185 * s, trunk, 0.033 * s)
    let a = [rnd(-0.26, 0.26) * s, 1.4 * s, rnd(-0.22, 0.22) * s],
      b = [a[0] + 0.21 * s, 2.54 * s, a[2] - 0.12 * s]
    rod([0, -0.04, 0], a, 0.26 * s, trunk, 0.195 * s)
    rod(a, b, 0.21 * s, trunk, 0.154 * s)
    let offset = rnd(0, TAU)
    function spray(x, y, z, w, more) {
      let count = more ? 11 : 7
      for (let j = 0; j < count; j++) {
        const a = j * 2.39996,
          rr = Math.sqrt(j / count) * w
        const f = rnd(0.84, 1.38) * w
        let dx = cos(a) * rr,
          dy = rnd(-0.34, 0.34) * w - rr * 0.26,
          dz = sin(a) * rr
        let shade = clamp(Math.round(2.32 + dy * 2 + (y - 4.5) * 0.5 + rnd(-0.46, 0.52)), 0, 4)
        plane(
          (x + dx) * s,
          (y + dy) * s,
          (z + dz) * s,
          f * s * 1.21,
          f * s,
          m,
          shadeColors[shade],
          a + rnd(-0.75, 0.75),
          rnd(-1.28, 0.32),
          rnd(-0.63, 0.63),
        )
      }
    }
    for (let j = 0; j < 9; j++) {
      let ang = j * 2.39996 + offset,
        l = j === 8 ? 0.77 : rnd(1.65, 3.05) * (j >= 6 ? 0.67 : 1)
      const height = 3.58 + j * 0.31 + rnd(-0.34, 0.34)
      let dx = cos(ang),
        dz = sin(ang)
      const cx = l * dx,
        cz = l * dz
      let start = j < 3 ? a : b,
        mid = [(cx * 0.56 + rnd(-0.3, 0.3)) * s, height * 0.68 * s, (cz * 0.56 + rnd(-0.3, 0.3)) * s]
      rod(start, mid, 0.127 * s, trunk, 0.084 * s)
      let t = [cx * s, (height - 0.41) * s, cz * s]
      rod(mid, t, 0.087 * s, trunk, 0.028 * s)
      spray(cx, height, cz, rnd(1.16, 1.52), true)
      for (let k of [-1, 1]) {
        let ex = cx * 0.8 + dz * k * 0.84,
          ez = cz * 0.8 - dx * k * 0.84,
          ey = height + rnd(-0.64, 0.52)
        const r = [ex * s, (ey - 0.27) * s, ez * s]
        rod(mid, r, 0.056 * s, trunk, 0.016 * s, detail)
        rod(
          r,
          [(ex + 0.33 * dx) * s, (ey + 0.31) * s, (ez + 0.29 * dz) * s],
          0.021 * s,
          trunk,
          0.009 * s,
          detail,
          5,
        )
        if (k === 1 || j % 3 === 0) spray(ex, ey, ez, rnd(0.76, 1.18), false)
      }
    }
    spray(0, 5.1, 0, 1.89, true)
  })
}
export function bush(x, z, s = 1, y = 0, flowers = false) {
  shade(x, z, s * 1.63, s * 1.36, y + 0.021)
  lump(x, y + 0.36 * s, z, s * 0.62, s * 0.51, s * 0.55, pick(['#50824d', '#537e46', '#739c46']))
  for (let i = 0; i < 6; i++) {
    let a = i * 2.4
    plane(
      x + 0.24 * s * cos(a),
      y + rnd(0.48, 0.76) * s,
      z + 0.28 * s * sin(a),
      s * 1.07,
      s * 0.86,
      leaves,
      '#cce488',
      a,
      -0.45,
      rnd(-0.3, 0.3),
    )
  }
  if (flowers)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      lump(
        x + 0.48 * s * cos(a),
        y + rnd(0.54, 0.82) * s,
        z + 0.48 * s * sin(a),
        s * 0.124,
        s * 0.115,
        s * 0.124,
        pick(['#ffe4cb', '#fda3ae', '#fc778e', '#ffcdc6']),
        detail,
      )
    }
}
export function pot(x, z, size = 1, y = 0) {
  let s = size,
    clay = pick(['#b56440', '#925640', '#5a7c89', '#e8c288'])
  shade(x, z, s * 0.9, s * 0.86, y + 0.017)
  tube(x, y + 0.21 * s, z, 0.17 * s, 0.42 * s, clay, 0.25 * s, 10)
  tube(x, y + 0.39 * s, z, 0.271 * s, 0.08 * s, clay, 0.269 * s, 10)
  tube(x, y + 0.44 * s, z, 0.23 * s, 0.018 * s, '#483339')
  const flowers = pick(['#f06084', '#9ab4fe', '#ffffcc', '#ffaf66'])
  for (let i = 0; i < 9; i++) {
    let a = i * 2.4,
      h = rnd(0.61, 1.04) * s,
      xx = x + cos(a) * 0.23 * s,
      zz = z + sin(a) * 0.23 * s
    rod([x, y + 0.43 * s, z], [xx, y + h, zz], 0.021 * s, '#57813e', 0.021 * s, detail, 4)
    lump(
      xx,
      y + h - 0.075 * s,
      zz,
      s * 0.115,
      s * 0.11,
      s * 0.095,
      pick(['#66944f', '#83a646', '#497548']),
      detail,
    )
    lump(xx, y + h, zz, s * 0.08, s * 0.071, s * 0.08, flowers, detail)
  }
}
export function pine(x, z, s) {
  tube(x, 2.2 * s, z, 0.19 * s, s * 4.4, '#694940', 0.08 * s)
  for (let j = 0; j < 5; j++) {
    const w = (1.95 - 0.24 * j) * s
    tube(
      x,
      (2.25 + j * 1.02) * s,
      z,
      w,
      3.7 * s,
      ['#325c53', '#3f6f5c', '#4d775b', '#598767', '#63906a'][j],
      0.04,
      10,
    )
  }
}
export function scatter() {
  // Accumulation on curbs and under the trees.
  const petal = new T.CircleGeometry(1, 5)
  petal.rotateX(-pi / 2)
  const acc = []
  for (const t of trees)
    if (t.pink) {
      for (let i = 0; i < 238; i++) {
        const theta = i * 2.4,
          r = rnd(0.3, 4.65) * t.size
        let x = t.x + cos(theta) * r,
          z = t.z + sin(theta) * r
        if ((x < -23 && x > -31) || z < -40) continue
        acc.push([x, z])
      }
    }
  for (let j of [-1, 1])
    for (let i = 0; i < 1060; i++) {
      let z = rnd(-38, 48)
      acc.push([j * (2.81 + rnd(-1, 1) ** 3 * 1.7 + sin(z * 1.3) * 0.17), z])
    }
  const inst = new T.InstancedMesh(petal, new T.MeshLambertMaterial(), acc.length)
  const ob = new T.Object3D()
  for (let i = 0; i < acc.length; i++) {
    const [x, z] = acc[i]
    ob.position.set(x, rnd(0.026, 0.042), z)
    ob.rotation.y = rnd(0, TAU)
    let k = rnd(0.016, 0.06)
    ob.scale.set(k, 1, k * rnd(0.44, 0.8))
    ob.updateMatrix()
    inst.setMatrixAt(i, ob.matrix)
    inst.setColorAt(i, new T.Color(pick(['#fff4f5', '#ffbbda', '#ff9ab8', '#ffe1ed'])))
  }
  inst.receiveShadow = true
  scene.add(inst)
}
export function gulls() {
  // Articulated wings across the bay.
  const wing = new T.BufferGeometry()
  wing.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, 0, 0.09, 0.46, 0.115, 0.051, 0.957, -0.02, 0.216, 0.42, 0.12, -0.139, 0, 0, -0.11],
      3,
    ),
  )
  wing.setIndex([0, 1, 3, 0, 3, 4, 1, 2, 3])
  const mat = new T.MeshBasicMaterial({ color: '#6c6e76', side: T.DoubleSide })
  const birds = []
  for (let i = 0; i < 11; i++) {
    const bird = new T.Group()
    for (let k of [-1, 1]) {
      const node = new T.Mesh(wing, mat)
      node.scale.x = k
      bird.add(node)
    }
    scene.add(bird)
    birds.push(bird)
  }
  return (t) => {
    for (let [j, b] of birds.entries()) {
      const q = t * 0.087 + j * 0.549
      b.position.set(
        8 + 35 * sin(q) + 4 * sin(j),
        10 + 2.31 * sin(q * 1.57) + j * 0.62,
        -63 + 14 * cos(q) + j * 1.05,
      )
      b.rotation.set(0.02 * sin(q), 1.57 - q, 0.36 * sin(q + 0.9))
      const flap = 0.19 + 0.42 * sin(t * 5.11 + 3 * j) * Math.max(0, sin(t * 0.83 + j))
      b.children[0].rotation.z = -flap
      b.children[1].rotation.z = flap
    }
  }
}
export function petals() {
  const shape = new T.Shape()
  shape.moveTo(0, -0.77)
  shape.bezierCurveTo(-0.34, -0.51, -0.93, 0.42, -0.22, 0.77)
  shape.lineTo(0, 0.61)
  shape.lineTo(0.18, 0.78)
  shape.bezierCurveTo(0.92, 0.44, 0.4, -0.51, 0, -0.77)
  const g = new T.ShapeGeometry(shape, 4),
    m = glowMat(0.47, 0.35, { side: T.DoubleSide, vertexColors: false })
  const count = 880,
    mesh = new T.InstancedMesh(g, m, count),
    obj = new T.Object3D()
  mesh.frustumCulled = false
  const a = Array.from({ length: count }, (_, i) => {
    mesh.setColorAt(i, new T.Color(pick(['#ff88b1', '#ffb9d8', '#ffedec', '#ffcce1'])))
    return [rnd(0, 32), rnd(0, 10), rnd(0, 32), rnd(0.5, 1.18), rnd(0.025, 0.065)]
  })
  scene.add(mesh)
  const wrap = (x, n) => x - Math.floor(x / n + 0.5) * n
  return (time, pos) => {
    for (let i = 0; i < count; i++) {
      let [x, y, z, f, s] = a[i],
        t = time * f
      obj.position.set(
        pos.x + wrap(x + t * 0.86 + sin(t * 1.49 + z) * 0.78 - pos.x, 32),
        4.87 + wrap(y - t * 0.735 + 0.29 * cos(x + t * 2), 10),
        pos.z + wrap(z + t * 0.36 + 0.52 * cos(t * 1.94 + x) - pos.z, 32),
      )
      obj.rotation.set(i + t * 2.5, z + t * 1.62, t * 2.26 + sin(i + t))
      obj.scale.setScalar(s)
      obj.updateMatrix()
      mesh.setMatrixAt(i, obj.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}
