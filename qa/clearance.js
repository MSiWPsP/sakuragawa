// Evaluate the generated meshes, including cable spans whose endpoints may both
// clear the train even when the middle of the span cuts a corner.
import { Box3, Triangle, Vector3, Matrix4 } from 'three'
import { X, Y, Z, heading } from '../src/express.js'
import { section } from '../src/wayside.js'

export function check() {
  // The carriage end panels reach 0.343 m. Reserve extra clearance on both sides
  // and half a step beyond the end panels, including when climbing the grade.
  const envelope = new Box3(new Vector3(-1.6, 0.34, -5.25), new Vector3(1.6, 3.6, 5.25))
  const world = new Triangle(),
    local = new Triangle()
  let count = 0
  for (const [line, first, last] of [
    [3, 37.5, 150],
    [4, 49.5, 150],
    [3, 370, 765],
  ]) {
    const frames = new Map()
    for (let d = first; d <= last; d += 0.5) {
      const x = X(line, d),
        y = Y(line, d),
        z = Z(line, d)
      if (d < 90 && (x !== 5.73 || y !== 0)) throw Error('Misaligned town approach')
      frames.set(d, new Matrix4().makeRotationY(heading(line, d)).setPosition(x, y, z).invert())
    }
    count += frames.size
    for (let i = Math.max(1, Math.floor((first - 6) / 45)); i <= Math.floor((last + 6) / 45); i++) {
      const { group } = section(line, i)
      group.updateMatrixWorld()
      group.traverse((mesh) => {
        if (!mesh.isMesh || mesh.isInstancedMesh) return
        const {
          index,
          attributes: { position },
        } = mesh.geometry
        const vertex = (v, j) =>
          v.fromBufferAttribute(position, index ? index.getX(j) : j).applyMatrix4(mesh.matrixWorld)
        for (let j = 0; j < (index?.count ?? position.count); j += 3) {
          const a = vertex(world.a, j),
            b = vertex(world.b, j + 1),
            c = vertex(world.c, j + 2)
          const min = Math.min(a.z, b.z, c.z),
            max = Math.max(a.z, b.z, c.z)
          const start = line === 3 ? -max - 2 : min + 2
          const end = line === 3 ? -min - 2 : max + 2
          for (let d = Math.max(first, Math.floor(start - 6)); d <= Math.min(last, end + 6); d += 0.5) {
            const frame = frames.get(d)
            local.a.copy(a).applyMatrix4(frame)
            local.b.copy(b).applyMatrix4(frame)
            local.c.copy(c).applyMatrix4(frame)
            if (envelope.intersectsTriangle(local))
              throw Error('Obstruction S0' + (line + 1) + ' at ' + d + 'm ' + JSON.stringify(world))
          }
        }
      })
      group.removeFromParent()
    }
  }
  return count
}
