import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { V, scene, TAU, sin, cos, glowMat, canvas, texture } from './kit.js'

// One skin per actor. Sculpt in local joint coordinates and bake all of the
// little details (buttons, eyes, hair, paws) into the same indexed geometry.
const surface = glowMat(0.185, 0.29, { side: T.DoubleSide })
const contact = new T.MeshBasicMaterial({
  map: texture(
    canvas(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
      g.addColorStop(0, '#241828ba')
      g.addColorStop(0.5, '#24182a6b')
      g.addColorStop(1, '#22152800')
      c.fillStyle = g
      c.fillRect(0, 0, 64, 64)
    }),
  ),
  transparent: true,
  depthWrite: false,
})
const balls = new Map(),
  cube = new T.BoxGeometry(),
  soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.14)
const up = V(0, 1, 0)
export function contactShadow(width, length) {
  const shade = new T.Mesh(new T.PlaneGeometry(width, length), contact)
  shade.rotation.x = -Math.PI / 2
  return shade
}
export function puppet() {
  const positions = [],
    normals = [],
    colors = [],
    indices = [],
    skin = [],
    weights = [],
    joints = []
  const p = V(),
    n = V(),
    ink = new T.Color(),
    matrix = new T.Matrix4(),
    nm = new T.Matrix3(),
    q = new T.Quaternion()
  function bone(parent, x = 0, y = 0, z = 0) {
    const b = new T.Bone()
    b.position.set(x, y, z)
    b.origin = b.position.clone()
    b.idInSkin = joints.length
    if (parent) {
      parent.add(b)
      b.origin.add(parent.origin)
    }
    joints.push(b)
    return b
  }
  const root = bone()
  function stamp(b, geometry, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0, binding) {
    const start = positions.length / 3,
      attr = geometry.attributes
    if (rx.isQuaternion) q.copy(rx)
    else q.setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
    matrix.compose(p.set(x, y, z).add(b.origin), q, n.set(w, h, d))
    nm.getNormalMatrix(matrix)
    if (typeof color !== 'function') ink.set(color)
    for (let i = 0; i < attr.position.count; i++) {
      p.fromBufferAttribute(attr.position, i)
      if (typeof color === 'function') ink.set(color(p.x, p.y, p.z, i))
      p.applyMatrix4(matrix)
      n.fromBufferAttribute(attr.normal, i).applyNormalMatrix(nm)
      positions.push(p.x, p.y, p.z)
      normals.push(n.x, n.y, n.z)
      colors.push(ink.r, ink.g, ink.b)
      const joint = binding?.(i)
      const influence = joint ? joint[2] : b.blend ? b.blend(p) : 0
      skin.push((joint ? joint[0] : b).idInSkin, (joint ? joint[1] : b.second)?.idInSkin || 0, 0, 0)
      weights.push(1 - influence, influence, 0, 0)
    }
    const id = geometry.index
    for (let j = 0; j < (id ? id.count : attr.position.count); j++)
      indices.push(start + (id ? id.getX(j) : j))
  }
  function ell(b, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0, seg = 10) {
    if (!balls.has(seg))
      balls.set(seg, new T.SphereGeometry(1, seg, Math.max(5, Math.round(seg * 0.68))))
    stamp(b, balls.get(seg), x, y, z, w, h, d, color, rx, ry, rz)
  }
  const box = (b, x, y, z, w, h, d, col, rx, ry, rz, round = false) =>
    stamp(b, round ? soft : cube, x, y, z, w, h, d, col, rx, ry, rz)
  function line(b, a, end, r, col, r2 = r, sides = 7) {
    const from = V(...a),
      to = V(...end),
      v = to.clone().sub(from)
    const center = from.lerp(to, 0.5),
      g = new T.CylinderGeometry(r2, r, v.length(), sides, 1, true)
    stamp(
      b,
      g,
      center.x,
      center.y,
      center.z,
      1,
      1,
      1,
      col,
      new T.Quaternion().setFromUnitVectors(up, v.normalize()),
    )
    g.dispose()
  }
  function curve(b, path, r, col, steps = 10, sides = 5) {
    const g = new T.TubeGeometry(
      new T.CatmullRomCurve3(path.map((a) => V(...a))),
      steps,
      r,
      sides,
      false,
    )
    stamp(b, g, 0, 0, 0, 1, 1, 1, col)
    g.dispose()
  }
  // Closed rings described from bottom to top. Offsets, pleats and variable
  // hems give clothing, ears, hair and muzzles their own silhouettes.
  function loft(b, rows, col, sides = 16, sculpt, binding) {
    const coords = [],
      id = []
    rows.forEach(([y, w, d, x = 0, z = 0], i) => {
      for (let j = 0; j < sides; j++) {
        const a = (j * TAU) / sides,
          v = V(x + sin(a) * w, y, z + cos(a) * d)
        if (sculpt) sculpt(v, a, i)
        coords.push(v.x, v.y, v.z)
        const k = i * sides + j,
          m = i * sides + ((j + 1) % sides)
        if (i) id.push(k - sides, m - sides, k, m - sides, m, k)
      }
    })
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    g.setIndex(id)
    g.computeVertexNormals()
    stamp(b, g, 0, 0, 0, 1, 1, 1, col, 0, 0, 0, binding && ((i) => binding(Math.floor(i / sides))))
    g.dispose()
  }
  function skinMesh(material = surface) {
    const g = new T.BufferGeometry()
    for (const [key, ar] of [
      ['position', positions],
      ['normal', normals],
      ['color', colors],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(ar, 3))
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(skin, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
    g.setIndex(indices)
    const mesh = new T.SkinnedMesh(g, material)
    mesh.add(root)
    mesh.bind(new T.Skeleton(joints))
    mesh.receiveShadow = true
    mesh.boundingSphere = new T.Sphere(V(0, 0.8, 0), 1.55)
    return mesh
  }
  function done(size = 1, radius = 0.99) {
    const mesh = skinMesh()
    mesh.layers.enable(2)
    const group = new T.Group()
    const shade = contactShadow(radius, radius * 0.74)
    shade.position.y = 0.028
    group.add(mesh, shade)
    group.scale.setScalar(size)
    scene.add(group)
    return group
  }
  return { root, bone, ell, line, loft, box, curve, skinMesh, done }
}
export const angle = (x) => Math.atan2(sin(x), cos(x))
export function blink(t, cycle = 4.52) {
  const f = (t % cycle) / 0.158
  return f < 1 ? Math.max(0.054, 1 - sin(f * Math.PI)) : 1
}
