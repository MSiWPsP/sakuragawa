import {rooms} from './visits.js'
import * as T from 'three'
import { cherry, bark } from './sakura.js'
import {
  local,
  branch,
  smallDevice,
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
function foliage() {
  const map = texture(
    canvas(384, 384, (c, w, h) => {
      function petal(x, y, r, col) {
        c.beginPath()
        c.fillStyle = col
        c.ellipse(x, y, r, r * rnd(0.45, 1.05), rnd(0, pi), 0, TAU)
        c.fill()
      }
      const shades = ['#739354', '#94b857', '#b9d760', '#e6eb8b', '#acd866']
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
        }
      }
    }),
  )
  map.anisotropy = 1
  return leafMaterial(map, 0.43, true)
}
function leafMaterial(map, alphaTest, curved) {
  const m = glowMat(0.22, 0.055, { map, alphaTest, side: T.DoubleSide })
  m.userData.tuft = curved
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
const leaves = foliage()
export const trees = []
export function tree(x, z, size = 1, pink = true, base = 0) {
  const center = local(x, base, z)
  trees.push({ x: center.x, z: center.z, size, pink })
  const m = leaves
  const shadeColors = ['#4a7151', '#7ca860', '#aacc77', '#d5ef9f', '#e0ffb3']
  at(x, base, z, rnd(-0.1, 0.1), () => {
    let s = size
    shade(0, 0, s * 2.9, s * 2.55, 0.029)
    collider(0, 0, 0.48 * s, 0.48 * s, 'tree')
    if (pink) return cherry(size)
    const trunk = pick(['#51383c', '#5b4240', '#503c3b', '#684642'])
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
// Compact black pines, with layers of sunlit needle fans on crooked boughs.
let pineSeed = 634
function pr(a = 0, b = 1) {
  pineSeed = (Math.imul(1664525, pineSeed) + 1013904223) >>> 0
  return a + ((b - a) * pineSeed) / 4294967296
}
function needleSpray() {
  const image = canvas(512, 320, (c) => {
    c.lineCap = 'round'
    for (let i = 0; i < 118; i++) {
      const a = pr(0, TAU),
        r = Math.sqrt(pr()),
        x = 254 + 182 * r * cos(a),
        y = 172 + 72 * r * sin(a) + 0.001 * (x - 255) ** 2
      const g = (256 - y) / 200 + pr(-0.18, 0.18)
      const stroke = (ax, ay, bx, by, w, col) => {
        c.lineWidth = w
        c.strokeStyle = col
        c.beginPath()
        c.moveTo(ax, ay)
        c.lineTo(bx, by)
        c.stroke()
      }
      stroke(255, 239, x, y, pr(3, 8), '#243f34')
      const col = ['#244941', '#355e46', '#467853', '#669559', '#93b969', '#b1cb72']
      for (let j = 0; j < 20; j++) {
        const t = pr(-1.64, 1.64),
          h = pr(19, 63)
        const dx = x + sin(t) * h,
          dy = y - cos(t) * h
        stroke(x, y, dx, dy, pr(2, 6), col[clamp(Math.floor(g * 4 + pr(-1, 2)), 0, 5)])
        for (let f = -1; f < 2; f++)
          stroke(
            dx,
            dy,
            dx + sin(t + f * 0.46) * 17,
            dy - cos(t + f * 0.46) * 17,
            pr(1.4, 3.3),
            col[clamp(Math.floor(g * 4 + pr(0.3, 3)), 0, 5)],
          )
      }
    }
  })
  return texture(image)
}
const needleMap = needleSpray()
const needles = leafMaterial(needleMap, 0.34, true),
  farNeedles = leafMaterial(needleMap, 0.34, false)
export function pine(x, z, size, near = false) {
  const s = 0.64 + size * 0.31,
    seed = pr(0, TAU)
  const p = (a, y, b) => local(x + s * a, s * y, z + s * b)
  const stem = (h) => [
    0.19 * sin(h * 1.94 + seed) - 0.19 * sin(seed) + 0.044 * h,
    h,
    0.14 * sin(h * 2) * cos(seed),
  ]
  const trunk = [],
    radii = []
  for (let i = 0; i <= 10; i++) {
    trunk.push(p(...stem(i * 0.48)))
    radii.push(s * (0.149 - 0.012 * i + (i === 0 ? 0.09 : 0)))
  }
  branch(trunk, radii, bark, '#ab9084', near ? 10 : 6)
  if (near) {
    collider(x, z, 0.33 * s, 0.33 * s, 'tree')
    shade(x, z, 1.88 * s, 1.8 * s, 0.022)
    for (let j = 0; j < 6; j++)
      branch(
        [
          trunk[1],
          p(0.27 * cos(j), 0.085, 0.27 * sin(j)),
          p(0.57 * cos(j * 1.05), 0.015, 0.57 * sin(j * 1.05)),
        ],
        [0.109 * s, 0.075 * s, 0.009 * s],
        bark,
        '#b29a80',
        6,
      )
  }
  function spray(a, h, b, w, angle) {
    const layers = near ? 7 : 4
    for (let k = 0; k < layers; k++) {
      const f = k * 2.4 + angle,
        u = pr(0.93, 1.21) * w
      plane(
        x + s * (a + cos(f) * w * 0.19),
        s * (h + pr(-0.085, 0.125)),
        z + s * (b + sin(f) * w * 0.19),
        s * u,
        s * u * 0.56,
        near ? needles : farNeedles,
        k < 2 ? '#9eb8af' : h > 4 ? '#fffeda' : '#eaf4d3',
        f,
        pr(-1.4, 0.29),
        pr(-0.28, 0.28),
      )
    }
  }
  const count = near ? 13 : 10
  for (let i = 0; i < count; i++) {
    const t = i / count,
      a = i * 2.399 + seed,
      h = 1.23 + t * 3.36 + pr(-0.1, 0.1)
    const [tx, , tz] = stem(h),
      l = (1.42 - 0.73 * t) * pr(0.75, 1.05)
    const tip = (r, y, d = 0) => [tx + cos(a + d) * l * r, h + y, tz + sin(a + d) * l * r]
    const elbow = tip(0.49, 0.1, 0.16),
      end = tip(1, 0.43)
    branch(
      [p(tx, h, tz), p(...elbow), p(...tip(0.88, 0.22)), p(...end)],
      [0.082 * s, 0.058 * s, 0.034 * s, 0.009 * s],
      bark,
      '#be9888',
      near ? 6 : 4,
    )
    spray(...end, pr(1.17, 1.43) - t * 0.39, a)
    if (near || i % 2 === 0) {
      const fork = tip(0.81, 0.54, i % 2 ? 0.64 : -0.63)
      branch([p(...elbow), p(...fork)], [0.044 * s, 0.01 * s], bark, '#b79386', 4)
      spray(...fork, 0.99 - t * 0.23, a + 1)
    }
  }
  spray(...stem(4.8), 1.47, seed)
}
const petalInks = ['#ff94b3', '#ffb9d8', '#fff5ef', '#ffd8e4', '#fff3f7']
// A split tip and an off-axis fold catch small highlights as a petal tumbles.
function petalShape(fold) {
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0,
        0,
        fold,
        0,
        -0.84,
        0,
        0.41,
        -0.27,
        0.02,
        0.51,
        0.32,
        -0.03,
        0.24,
        0.79,
        0.04,
        0.01,
        0.6,
        0.08,
        -0.23,
        0.78,
        0.07,
        -0.51,
        0.37,
        0.02,
        -0.41,
        -0.24,
        0.01,
      ],
      3,
    ),
  )
  g.setIndex(Array.from({ length: 8 }, (_, i) => [0, i + 1, ((i + 1) % 8) + 1]).flat())
  g.computeVertexNormals()
  return g
}
export function scatter() {
  const petal = smallDevice ? new T.CircleGeometry(0.71, 5) : petalShape(0.084)
  petal.rotateX(-pi / 2)
  const cells = new Map()
  const outsideStore = (x, z) => x < -13.9 || x > -4.09 || z < 0 || z > 6.86
  function add(x, z) {
    if ((x < -23 && x > -31) || z < -40 || !outsideStore(x, z)) return
    let y = Math.abs(Math.abs(x) - 3.125) < 0.083 ? 0.085 : 0.024
    const key = Math.floor(x / 22) + ',' + Math.floor(z / 22)
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key).push([x, y, z])
  }
  // Let wind gather fallen blossoms in loose crescents by roots and drains.
  for (const t of trees)
    if (t.pink) {
      for (let j = 0; j < (smallDevice ? 13 : 23); j++) {
        const angle = j * 2.4,
          r = (0.35 + 4.32 * rnd() ** 1.63) * t.size
        const cx = t.x + cos(angle) * r + 0.22,
          cz = t.z + sin(angle) * r
        const width = rnd(0.13, 0.97)
        for (let i = 0; i < 15; i++) add(cx + rnd(-width, width), cz + rnd(-0.46, 0.46) * width)
      }
    }
  for (let side of [-1, 1])
    for (let j = 0; j < 148; j++) {
      const cz = rnd(-38, 48),
        cx = side * (2.91 + rnd(-0.44, 0.079))
      for (let k = 0; k < 14; k++) add(cx + rnd(-1, 1) ** 3 * 1.03, cz + rnd(-0.57, 0.57))
    }
  const mat = new T.MeshLambertMaterial(),
    ob = new T.Object3D()
  for (const acc of cells.values()) {
    const inst = new T.InstancedMesh(petal, mat, acc.length)
    for (let i = 0; i < acc.length; i++) {
      const [x, y, z] = acc[i]
      ob.position.set(x, y + rnd(0.003, 0.009), z)
      ob.rotation.y = rnd(0, TAU)
      let k = rnd(0.027, 0.061)
      ob.scale.set(k, k, k * rnd(0.78, 1.27))
      ob.updateMatrix()
      inst.setMatrixAt(i, ob.matrix)
      inst.setColorAt(i, new T.Color(pick(petalInks)))
    }
    inst.receiveShadow = true
    scene.add(inst)
  }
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
  return (s) => {
    const t = s.t
    for (let [j, b] of birds.entries()) {
      b.visible = s.night < 0.79 && s.rain < 0.37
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
  const motion = { value: 0 },
    viewer = { value: new T.Vector3() },
    trainZ = { value: 0 }
  const make = (count, water) => {
    const g = petalShape(water ? 0.056 : 0.296)
    if (water) g.rotateX(-pi / 2)
    const m = glowMat(water ? 0.23 : 0.39, water ? 0.24 : 0.28, {
      side: T.DoubleSide,
      vertexColors: false,
    })
    const field = new T.InstancedMesh(g, m, count)
    const params = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4)
    g.setAttribute('flake', params)
    const obj = new T.Object3D()
    for (let i = 0; i < count; i++) {
      if (water) {
        const cluster = Math.floor(i / 9) * 2.399
        params.setXYZW(
          i,
          -27 + 3.46 * sin(cluster) + rnd(-0.206, 0.206),
          rnd(-0.25, 0.25),
          cluster * 4.75 + rnd(-0.74, 0.74),
          rnd(0.032, 0.067),
        )
      } else {
        params.setXYZW(i, rnd(0, 32), rnd(0, 10), rnd(0, 32), rnd(0.026, 0.059))
        obj.rotation.set(rnd(0, TAU), rnd(0, TAU), rnd(0, TAU))
        obj.updateMatrix()
      }
      field.setMatrixAt(i, obj.matrix)
      field.setColorAt(i, new T.Color(pick(petalInks)))
    }
    const base = m.onBeforeCompile
    m.customProgramCacheKey = () => (water ? 'floating' : 'falling')
    m.onBeforeCompile = (shader) => {
      base(shader)
      Object.assign(shader.uniforms, { motion, viewer, trainZ })
      const header = `
        attribute vec4 flake;
        uniform float motion,trainZ;
        uniform vec3 viewer;
        mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      `
      const drift = `
        vec3 p=flake.xyz;
        p.x+=.104*sin(p.z*.52+motion*1.3);
        p.z=mod(p.z-motion*.29+41.,89.)-41.;
        p.y=-1.084+.006*sin(motion*2.7+p.y*8.+p.z);
        vec3 transformed=position*flake.w;
        transformed.xz=turn(motion*.49+flake.z*1.483)*transformed.xz;
        transformed+=p;
      `
      const wind = `
        float t=motion*(.56+.056*flake.y);
        float gust=sin(motion*.83+flake.z*.19)*.61+.36*sin(motion*1.9+flake.x*.22);
        float turnRate=t*2.73+gust;
        vec3 objectNormal=normal;
        objectNormal.xy=turn(turnRate)*objectNormal.xy;
        objectNormal.yz=turn(t*1.94)*objectNormal.yz;
      `
      const fall = `
        vec3 p=flake.xyz;
        p.x+=t*.83+.75*sin(t*1.68+p.z)+gust;
        p.z+=t*.39+.52*cos(t*1.94+flake.x)+.45*gust;
        p.xz=viewer.xz+mod(p.xz-viewer.xz+16.,32.)-16.;
        bool canal=(p.x>-31.&&p.x< -23.)||p.z< -41.;
        float elevation=mod(flake.y-t*.78+.27*cos(flake.x+t*2.1),10.);
        p.y=elevation-(canal?1.1:0.);
        vec3 diff=p-viewer;
        float scale=flake.w*smoothstep(.34,1.34,length(diff))*(1.-smoothstep(12.,16.,length(diff.xz)))*smoothstep(.01,.28,elevation);
        if((p.x> -13.88&&p.x< -4.14&&p.z<6.91&&p.z>-.21&&p.y<4.19)||
           (abs(p.x-5.73)<1.42&&abs(p.z-trainZ)<10.57&&p.y<3.26))scale=0.;
        ${rooms.map(r=>`if(abs(p.x-(${r.cx}))<${(r.d/2).toFixed(3)}&&abs(p.z-(${r.z}.0))<${(r.w/2).toFixed(3)}&&p.y<3.3)scale=0.;`).join('\n')}
        vec3 transformed=position*scale;
        transformed.xy=turn(turnRate)*transformed.xy;
        transformed.yz=turn(t*1.94)*transformed.yz;
        transformed+=transpose(mat3(instanceMatrix))*p;
      `
      shader.vertexShader =
        header + shader.vertexShader.replace('#include <begin_vertex>', water ? drift : fall)
      if (!water)
        shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', wind)
    }
    field.frustumCulled = false
    field.receiveShadow = true
    scene.add(field)
    return field
  }
  const airborne = make(1610, false),
    afloat = make(1620, true)
  return (s, pos) => {
    viewer.value.copy(pos)
    motion.value = s.gust * (s.quietMotion ? 0.28 : 1)
    trainZ.value = s.rail.z
    airborne.count = Math.round((s.low ? 890 : 1610) * (1 - 0.84 * s.rain))
    afloat.visible = Math.abs(pos.x + 27) < 21
    afloat.count = s.low ? 820 : 1620
  }
}
