import * as T from 'three'
export const pi = Math.PI,
  TAU = 2 * pi,
  sin = Math.sin,
  cos = Math.cos,
  clamp = T.MathUtils.clamp,
  mix = T.MathUtils.lerp
let seed = 473233
export const rnd = (a = 0, b = 1) =>
  a + ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * (b - a)
export const pick = (arr) => arr[Math.floor(rnd(0, arr.length))]
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const scene = new T.Scene(),
  obstacles = [],
  interactions = [],
  effects = []
export const canvas = (w, h, draw) => {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  draw(el.getContext('2d'), w, h)
  return el
}
export function texture(el, repeat = false) {
  const t = new T.CanvasTexture(el)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
export const dark = '#364452',
  wood = '#804e38',
  eave = '#455268',
  cream = '#fff1d6',
  iron = '#596174',
  red = '#cf3b32'
export const solids = new T.MeshLambertMaterial({ vertexColors: true })
export const detail = solids.clone()
export const flat = new T.MeshBasicMaterial({ vertexColors: true })
export const emissives = []
export const glowMat = (factor = 0.2, evening = 1, opts = {}) => {
  let m = new T.MeshLambertMaterial({ vertexColors: true, ...opts })
  // Retain the painted colour under lamplight.
  m.onBeforeCompile = (s) => {
    s.uniforms.lit = m.userData.lit
    s.fragmentShader =
      'uniform float lit;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        'outgoingLight += diffuseColor.rgb * lit;\n#include <opaque_fragment>',
      )
  }
  m.userData.lit = { value: factor }
  emissives.push([m, factor, evening])
  return m
}
export const lit = glowMat(0.15, 1.2)
const mats = new Map()
export function painted(key, w, h, draw, light = 0.08, night = 0.58, alpha = false) {
  if (!mats.has(key)) {
    const map = texture(canvas(w, h, draw))
    const m = glowMat(light, night, { map, alphaTest: alpha ? 0.42 : 0 })
    m.userData.nocast = true
    mats.set(key, m)
  }
  return mats.get(key)
}
export function lettering(
  c,
  txt,
  x,
  y,
  size,
  ink = '#fff',
  weight = 800,
  family = 'sans-serif',
  mw = 1000,
) {
  c.fillStyle = ink
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.font =
    weight +
    ' ' +
    size +
    'px ' +
    (family === 'jp'
      ? '"Noto Sans JP","Yu Gothic","Microsoft YaHei",sans-serif'
      : family === 'serif'
        ? '"Noto Serif JP","Yu Mincho",SimSun,serif'
        : family)
  c.fillText(txt, x, y, mw)
}
export function label(s, bg, fg, ratio = 3, opts = {}) {
  const h = opts.vertical ? 768 : 192,
    w = Math.ceil(ratio * h)
  return painted(
    JSON.stringify([s, bg, fg, ratio, opts]),
    w,
    h,
    (c) => {
      if (bg) {
        c.fillStyle = bg
        c.fillRect(0, 0, w, h)
      }
      if (opts.border) {
        const b = Math.min(w, h) * 0.045
        c.strokeStyle = fg
        c.lineWidth = b * 0.57
        c.strokeRect(b, b, w - b * 2, h - b * 2)
      }
      if (opts.vertical) {
        const l = (h * 0.86) / s.length
        Array.from(s).forEach((ch, i) =>
          lettering(
            c,
            ch,
            w / 2,
            h * 0.07 + l * (i + 0.47),
            Math.min(l * 0.96, w * 0.84),
            fg,
            800,
            opts.font || 'serif',
          ),
        )
      } else
        lettering(
          c,
          s,
          w / 2,
          h * 0.49,
          h * (opts.size || 0.71),
          fg,
          opts.weight || 800,
          opts.font || 'jp',
          w * 0.92,
        )
    },
    opts.light,
    opts.night,
    !bg,
  )
}
let origin = V(),
  angle = 0,
  cs = 1,
  sn = 0,
  root = scene
export const local = (x, y, z) => V(origin.x + x * cs + z * sn, origin.y + y, origin.z + z * cs - x * sn)
export function at(x, y, z, rot, fn) {
  const o = origin,
    a = angle
  origin = local(x, y, z)
  angle += rot
  cs = cos(angle)
  sn = sin(angle)
  fn()
  origin = o
  angle = a
  cs = cos(a)
  sn = sin(a)
}
export function collider(x, z, w, d, tag = 'wall') {
  const a = local(x, 0, z),
    u = Math.abs(cs) * w + Math.abs(sn) * d,
    v = Math.abs(sn) * w + Math.abs(cs) * d
  const obstacle = { x: a.x, z: a.z, w: u / 2, d: v / 2, tag }
  obstacles.push(obstacle)
  return obstacle
}
export function action(x, z, r, id, name) {
  const p = local(x, 0, z)
  const interaction = { x: p.x, z: p.z, r, id, name }
  interactions.push(interaction)
  return interaction
}
export function moving(fn) {
  flush()
  const group = new T.Group()
  root.add(group)
  const prev = root
  root = group
  fn()
  flush()
  root = prev
  return group
}
const batches = new Map()
function batch(mat, pos) {
  const key =
    mat.id + ':' + (root === scene ? Math.floor(pos.x / 24) + ',' + Math.floor(pos.z / 24) : 'mov')
  let b = batches.get(key)
  if (!b) batches.set(key, (b = { p: [], n: [], c: [], uv: [], i: [], mat }))
  return b
}
// A continuous tapered tube, with the cross section transported along a branch.
// The connected rings keep bark grain and normals continuous across bends.
export function branch(points, radii, material, tint, sides) {
  const b = batch(material, points[0])
  const color = new T.Color(tint)
  const axis = V(),
    tangent = V(1, 0, 0),
    bitangent = V(),
    n = V()
  let length = 0
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    if (i) length += p.distanceTo(points[i - 1])
    axis.subVectors(points[Math.min(i + 1, points.length - 1)], points[Math.max(0, i - 1)]).normalize()
    if (Math.abs(tangent.dot(axis)) > 0.99) tangent.set(0, 0, 1)
    bitangent.crossVectors(axis, tangent).normalize()
    tangent.crossVectors(bitangent, axis).normalize()
    for (let j = 0; j <= sides; j++) {
      const a = (TAU * j) / sides,
        r = radii[i] * (1 + 0.05 * sin(a * 3 + i * 0.48) + 0.037 * cos(a * 5))
      n.copy(tangent).multiplyScalar(cos(a)).addScaledVector(bitangent, sin(a))
      const k = b.p.length / 3
      b.p.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r)
      b.n.push(n.x, n.y, n.z)
      b.c.push(color.r, color.g, color.b)
      if (material.map) b.uv.push(j / sides, length * 0.71)
      if (i && j) b.i.push(k - sides - 2, k - sides - 1, k, k - sides - 2, k, k - 1)
    }
  }
}
export function flush() {
  for (const { p, n, c, uv, i, mat } of batches.values()) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    if (mat.map) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(i)
    const mesh = new T.Mesh(g, mat)
    mesh.castShadow = mat !== detail && mat !== flat && !mat.userData.nocast
    mesh.receiveShadow = mat !== flat
    mesh.matrixAutoUpdate = false
    root.add(mesh)
  }
  batches.clear()
}
const cube = new T.BoxGeometry(),
  rect = new T.PlaneGeometry(1, 1),
  ball = new T.SphereGeometry(1, 10, 7),
  bead = new T.SphereGeometry(1, 7, 5),
  rock = new T.DodecahedronGeometry(1, 0)
export const mobile = matchMedia('(pointer:coarse)').matches
export const smallDevice = mobile || innerWidth < 760
const divisions = smallDevice ? 2 : 4
const tuft = new T.PlaneGeometry(1, 1, divisions, divisions)
const verts = tuft.attributes.position
for (let i = 0; i < verts.count; i++)
  verts.setZ(i, 0.19 - 0.64 * (verts.getX(i) ** 2 + verts.getY(i) ** 2))
tuft.computeVertexNormals()
const shapes = new Map()
function cached(k, init) {
  if (!shapes.has(k)) shapes.set(k, init())
  return shapes.get(k)
}
const up = V(0, 1, 0),
  quat = new T.Quaternion(),
  mat4 = new T.Matrix4(),
  nm = new T.Matrix3(),
  p = V(),
  n = V(),
  col = new T.Color(),
  rot = new T.Euler()
export function stamp(g, x, y, z, w, h, d, color, m, rx = 0, ry = 0, rz = 0, uvx = 1, uvy = 1, ao = 0) {
  const pos = local(x, y, z),
    b = batch(m, pos)
  if (rx?.isQuaternion) quat.setFromAxisAngle(up, angle).multiply(rx)
  else quat.setFromEuler(rot.set(rx, angle + ry, rz, 'YXZ'))
  mat4.compose(pos, quat, p.set(w, h, d))
  nm.getNormalMatrix(mat4)
  const a = g.attributes,
    start = b.p.length / 3
  col.set(color)
  for (let j = 0; j < a.position.count; j++) {
    p.fromBufferAttribute(a.position, j)
    const v = 1 - ao * clamp(0.5 - p.y, 0, 1)
    p.applyMatrix4(mat4)
    n.fromBufferAttribute(a.normal, j).applyNormalMatrix(nm)
    b.p.push(p.x, p.y, p.z)
    b.n.push(n.x, n.y, n.z)
    b.c.push(col.r * v, col.g * v, col.b * v)
    if (m.map) b.uv.push(a.uv.getX(j) * uvx, a.uv.getY(j) * uvy)
  }
  if (g.index) for (let j = 0; j < g.index.count; j++) b.i.push(start + g.index.array[j])
  else for (let j = 0; j < a.position.count; j++) b.i.push(start + j)
}
export function box(x, y, z, w, h, d, color, m = solids, rx = 0, ry = 0, rz = 0, ao = 0) {
  stamp(cube, x, y, z, w, h, d, color, m, rx, ry, rz, 1, 1, ao)
}
export function oval(x, y, z, w, h, d, color, m = solids, rx = 0, ry = 0, rz = 0) {
  const shape = mobile && Math.max(w, h, d) < 0.12 ? bead : ball
  stamp(shape, x, y, z, w, h, d, color, m, rx, ry, rz)
}
export function lump(x, y, z, w, h, d, color, m = solids) {
  stamp(rock, x, y, z, w, h, d, color, m, rnd(-0.15, 0.15), rnd(0, pi), rnd(-0.1, 0.1))
}
export function tube(x, y, z, r, h, color, r2 = r, seg = 9, m = solids, rx = 0, ry = 0, rz = 0) {
  if (mobile && Math.max(r, r2) <= 0.07) seg = Math.min(seg, 7)
  const ratio = Math.round((r2 / r) * 100) / 100
  stamp(
    cached('c' + ratio + 'x' + seg, () => new T.CylinderGeometry(ratio, 1, 1, seg)),
    x,
    y,
    z,
    r,
    h,
    r,
    color,
    m,
    rx,
    ry,
    rz,
  )
}
export function ring(x, y, z, r, thickness, color, m = detail, rx = 0, ry = 0, rz = 0) {
  stamp(
    cached(
      't' + (thickness / r).toFixed(2),
      () => new T.TorusGeometry(1, thickness / r, mobile ? 4 : 6, mobile ? 16 : 24),
    ),
    x,
    y,
    z,
    r,
    r,
    r,
    color,
    m,
    rx,
    ry,
    rz,
  )
}
export function rod(a, b, r, color, r2 = r, m = solids, seg = 7) {
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    h = dir.length()
  if (h < 0.0001) return
  tube(
    a[0] + dir.x / 2,
    a[1] + dir.y / 2,
    a[2] + dir.z / 2,
    r,
    h,
    color,
    r2,
    seg,
    m,
    new T.Quaternion().setFromUnitVectors(up, dir.normalize()),
  )
}
export function plane(x, y, z, w, h, m, color = 0xffffff, ry = 0, rx = 0, rz = 0, u = 1, v = 1) {
  stamp(m.userData.tuft ? tuft : rect, x, y, z, w, h, m.userData.tuft ? h : 1, color, m, rx, ry, rz, u, v)
}
// Address a tile on a shared sheet without allocating a material per product.
export function decal(
  x,
  y,
  z,
  w,
  h,
  material,
  tile,
  columns,
  rows,
  rx = 0,
  ry = 0,
  rz = 0,
  geometry = rect,
  d = 1,
) {
  const b = batch(material, local(x, y, z))
  const i = b.uv.length
  stamp(geometry, x, y, z, w, h, d, 0xffffff, material, rx, ry, rz, 0.987 / columns, 0.987 / rows)
  for (let j = i; j < b.uv.length; j += 2) {
    b.uv[j] += ((tile % columns) + 0.0065) / columns
    b.uv[j + 1] += 1 - (Math.floor(tile / columns) + 0.9935) / rows
  }
}
export function floor(x, y, z, w, d, m, color = 0xffffff, u = 1, v = 1, ry = 0) {
  plane(x, y, z, w, d, m, color, ry, -pi / 2, 0, u, v)
}
export function triangle(a, b, c, color, m = solids) {
  const pts = [a, b, c].map((v) => local(...v)),
    buf = batch(m, pts[0]),
    i = buf.p.length / 3
  n.subVectors(pts[1], pts[0]).cross(p.subVectors(pts[2], pts[0])).normalize()
  col.set(color)
  for (const v of pts) {
    buf.p.push(v.x, v.y, v.z)
    buf.n.push(n.x, n.y, n.z)
    buf.c.push(col.r, col.g, col.b)
  }
  buf.i.push(i, i + 1, i + 2)
}
export function wire(a, b, dip, r = 0.014, color = '#252b3c', steps = 10) {
  let last = a
  for (let i = 1; i <= steps; i++) {
    let t = i / steps,
      pt = a.map((v, j) => mix(v, b[j], t) - (j === 1 ? dip * 4 * t * (1 - t) : 0))
    rod(last, pt, r, color, r, detail, 5)
    last = pt
  }
}
const shadow = new T.MeshBasicMaterial({
  map: texture(
    canvas(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, '#31253e9a')
      g.addColorStop(0.5, '#2a263d53')
      g.addColorStop(1, '#29244500')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }),
  ),
  transparent: true,
  depthWrite: false,
  vertexColors: true,
})
shadow.userData.nocast = true
export const shade = (x, z, w, d, y = 0.018) => floor(x, y, z, w, d, shadow)
export const halo = new T.SpriteMaterial({
  map: texture(
    canvas(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, '#ffedbaed')
      g.addColorStop(0.16, '#ffbd7465')
      g.addColorStop(0.48, '#ff966721')
      g.addColorStop(1, '#ff693000')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }),
  ),
  blending: T.AdditiveBlending,
  opacity: 0.25,
  depthWrite: false,
})
export const lampLocations = []
export function lamp(x, y, z, w) {
  if (root === scene) lampLocations.push(local(x, y, z))
  const s = new T.Sprite(halo)
  s.position.copy(local(x, y, z))
  s.scale.set(w, w, 1)
  root.add(s)
}
const pool = new T.MeshBasicMaterial({
  map: halo.map,
  vertexColors: true,
  depthWrite: false,
  transparent: true,
  opacity: 0,
  blending: T.AdditiveBlending,
})
pool.userData.nocast = true
export function glow(x, z, w, d, y = 0.063, color = '#ffbc7e') {
  floor(x, y, z, w, d, pool, color)
}
export function lighting(night) {
  pool.opacity = night * 0.93
  for (const [m, a, b] of emissives) m.userData.lit.value = mix(a, b, night)
  halo.opacity = mix(0.23, 1, night)
}
