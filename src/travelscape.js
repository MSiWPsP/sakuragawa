import * as T from 'three'
import {
  scene,
  clamp,
  pi,
  sin,
  cos,
  tube,
  box,
  ring,
  rod,
  moving,
  detail,
  oval,
  smallDevice,
} from './kit.js'
import { section, animateGrass } from './wayside.js'
import { X, Y, Z, heading, length, lineOf, tunnel } from './express.js'
import { peaks, sun, ambient, waterAt } from './sky.js'

function flock() {
  const group = new T.Group(),
    wings = []
  for (let i = 0; i < 8; i++) {
    const bird = new T.Group()
    for (const k of [-1, 1]) {
      const w = moving(() => {
        rod([0, 0, 0], [k * 0.59, 0.19, 0], 0.076, '#fff8e6', 0.045, detail)
        rod([k * 0.59, 0.19, 0], [k * 1.12, 0.05, 0.14], 0.052, '#eeeef8', 0.012, detail)
        rod([k * 0.99, 0.085, 0.104], [k * 1.23, 0.034, 0.19], 0.023, '#293c53', 0.004, detail)
      })
      wings.push({ w, i, k })
      bird.add(w)
    }
    group.add(bird)
  }
  scene.add(group)
  return (s, d) => {
    const e = s.express
    group.visible = e?.line === 3 && Math.abs(d - 574 - 60 * e.event) < 129
    if (!group.visible) return
    for (const { w, k, i } of wings) w.rotation.z = k * (0.13 + 0.33 * sin(3 * s.t + i))
    group.children.forEach((bird, i) => {
      const t = d - 574 - 60 * e.event
      bird.position.set(
        -3 - i * 1.61 - 0.001 * t * t,
        1.1 + sin(s.t + i) * 1.1 + i * 0.49,
        s.rail.z + t * 0.34 + sin(i * 6.67) * 12 - 6,
      )
      bird.rotation.y = 0.16 * cos(i + s.t * 0.6)
    })
  }
}
function countryLife(root) {
  const cyclist = moving(() => {
    for (const k of [-1, 1]) {
      ring(0, 0.367, k * 0.597, 0.336, 0.036, '#373149', detail, 0, pi / 2)
      rod([0, 0.37, 0.59 * k], [0, 0.91, 0.33 * k], 0.028, '#bb3934')
      rod([0, 0.37, 0.59 * k], [0, 0.37, 0], 0.024, '#bb3934')
      rod([0, 0.41, 0], [0, 0.94, 0.31 * k], 0.032, '#bb3934')
      rod([k * 0.16, 1.36, -0.17], [k * 0.23, 1.08, 0.416], 0.054, '#f6eece')
    }
    rod([0, 0.39, 0.615], [0, 1.09, 0.4], 0.029, '#3d3d46')
    box(0, 1.08, 0.42, 0.54, 0.034, 0.05, '#333142')
    box(0, 0.99, -0.27, 0.3, 0.092, 0.29, '#27283d')
    oval(0, 1.26, -0.18, 0.226, 0.324, 0.16, '#faf2d7', detail, 0.29)
    oval(0, 1.63, -0.083, 0.16, 0.205, 0.161, '#f7bc84', detail)
    oval(0, 1.7, -0.137, 0.186, 0.183, 0.166, '#423543', detail)
    box(0, 1.26, -0.33, 0.351, 0.391, 0.196, '#374061', detail, 0.29)
  })
  const legs = [-1, 1].map((k) => {
    const leg = moving(() => {
      rod([0, 0, 0], [0, -0.279, 0.352], 0.08, '#384264')
      rod([0, -0.279, 0.352], [0, -0.699, 0.254], 0.066, '#384264')
      oval(0, -0.698, 0.29, 0.07, 0.064, 0.14, '#f6efda', detail)
    })
    leg.position.set(k * 0.104, 0.997, -0.25)
    cyclist.add(leg)
    return leg
  })
  const balloons = ['#e45e49', '#eeb638', '#4988a9'].map((color) =>
    moving(() => {
      for (let j = 0; j < 14; j++) {
        const a = (j * pi) / 7
        oval(cos(a) * 2.69, 0, sin(a) * 2.69, 1.47, 4, 1.47, j % 2 ? color : '#fff6d2', detail, 0, 0, 0)
        rod(
          [cos(a) * 2.53, -2.81, sin(a) * 2.53],
          [cos(a) * 0.63, -6.16, sin(a) * 0.63],
          0.027,
          '#664638',
        )
      }
      tube(0, -3, 0, 0.86, 3.34, color, 3.57, 14)
      box(0, -6.53, 0, 1.23, 1.1, 1.23, '#ad6843')
    }),
  )
  root.add(cyclist, ...balloons)
  return (s, d) => {
    const e = s.express
    cyclist.visible = e?.line === 4 && Math.abs(d - 280) < 90
    if (cyclist.visible) {
      const t = 280 + (d - 280) * 0.425 * e.dir
      cyclist.position.set(X(4, t) - 10.6, 0.213, Z(4, t))
      cyclist.rotation.y = heading(4, t)
      legs.forEach((leg, i) => (leg.rotation.x = 0.29 * sin(s.t * 8 + i * pi)))
    }
    balloons.forEach((b, i) => {
      b.visible = e?.line === 4 && Math.abs(d - 490) < 260 && i <= e.event
      if (b.visible) {
        b.position.set(
          -75 - i * 24,
          23 + 13 * i + 3 * sin(s.t * 0.21 + i),
          410 + i * 51 + 16 * sin(s.t * 0.04),
        )
        b.rotation.y = s.t * 0.07 + i
      }
    })
  }
}
export function landscapes(town) {
  const root = new T.Group(),
    parts = new Map()
  scene.add(root)
  // One coordinate frame for the town, both station approaches and the moving route.
  root.add(town)
  const approaches = new T.Group()
  for (const line of [3, 4]) {
    for (let i = 1; i <= 3; i++) approaches.add(section(line, i).group)
  }
  root.add(approaches)
  peaks.rotation.y = 1.55
  peaks.position.set(0, 0, -164)
  const birds = flock()
  const rural = countryLife(root)
  rural({}, 0)
  const sea = waterAt(0, -1.1, 0, 620, 620)
  sea.visible = false
  const max = smallDevice ? 4 : 5
  let last = 0
  function release(key, part) {
    root.remove(part.group)
    part.group.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
      else if (o.geometry) o.geometry.dispose()
    })
    parts.delete(key)
  }
  function load(line, d) {
    const center = Math.floor(d / 45)
    for (const [k, part] of parts) if (last !== line || Math.abs(k - center) > max + 1) release(k, part)
    for (let k = Math.max(4, center - max); k <= Math.min(27, center + max); k++) {
      if (parts.has(k)) continue
      const part = section(line, k)
      parts.set(k, part)
      root.add(part.group)
    }
  }
  return (s, renderer, camera) => {
    const e = s.express,
      line = lineOf(s),
      d = e?.d ?? length
    s.waterLevel = null
    if (!line && !last) return
    if (!line) {
      for (const [key, part] of parts) release(key, part)
      peaks.position.set(0, 0, -164)
      peaks.rotation.y = 1.55
      root.position.set(0, 0, 0)
      root.rotation.y = 0
      town.visible = approaches.visible = true
      sea.visible = false
      birds(s, 0)
      rural(s, 0)
      renderer.shadowMap.needsUpdate = true
      last = 0
      return
    }
    load(line, d)
    if (last !== line) renderer.shadowMap.needsUpdate = true
    last = line
    const yaw = heading(line, d),
      y = Y(line, d),
      x = X(line, d),
      z = Z(line, d)
    // In the carriage frame the train stays level and the land follows the track.
    root.rotation.y = -yaw
    root.position.set(x, y, z).applyQuaternion(root.quaternion).multiplyScalar(-1)
    root.position.x += 5.73
    root.position.z += z
    town.visible = d < 250
    approaches.visible = d < 435
    const outward = T.MathUtils.smoothstep(d, 60, 225)
    const rotation = T.MathUtils.lerp(1.55, line === 3 ? 1.55 : 1.31, outward)
    peaks.rotation.y = rotation - yaw
    peaks.position.set(0, -y, T.MathUtils.lerp(-164, z, outward))
    const water = line === 3 || (d > 310 && d < 800)
    sea.visible = water && !town.visible
    sea.position.set(0, -1.1 - y, z)
    if (line === 3 && town.visible && d > 28 && d < 165) s.waterLevel = -1.1 - y
    if (sea.visible && (line === 3 ? d > 366 : d > 500 && d < 645)) s.waterLevel = sea.position.y
    const dark = line === 3 ? tunnel(d) : 0
    scene.fog.density = T.MathUtils.lerp(scene.fog.density, 0.008 + s.cloud * 0.009, outward)
    if (dark > 0) {
      sun.intensity *= 1 - dark * 0.98
      ambient.intensity *= 1 - dark * 0.65
      scene.fog.color.lerp(new T.Color('#383346'), dark)
      scene.fog.density += 0.026 * dark
    }
    if (e && !s.quietMotion) {
      const speed = e.velocity / 12,
        bend = (heading(line, d + 7) - heading(line, d - 7)) * speed
      camera.rotation.z += clamp(bend * 0.6, -0.033, 0.033) * cos(s.yaw) + sin(s.t * 11) * speed * 0.0015
      camera.rotation.x += 0.5 * (Y(line, d - 1) - Y(line, d + 1)) * cos(s.yaw) * (line === 3 ? -1 : 1)
      camera.position.y += 0.005 * speed * sin(s.t * 13.4)
    }
    animateGrass(s.t)
    for (const [index, part] of parts) {
      if (part.grass) part.grass.visible = Math.abs(index * 45 + 22.5 - d) < 122
      for (const rotor of part.rotors) rotor.rotation.x = s.t * 0.55 + rotor.position.z
    }
    birds(s, d)
    rural(s, d)
  }
}
