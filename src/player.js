import { ground } from './express.js'
import * as T from 'three'
import { puppet, contactShadow } from './puppet.js'
import { jacket, sleeve, trousers } from './outfit.js'
import { playerUmbrella } from './umbrella.js'
import { provisions } from './carry.js'
import { V, scene, sin, cos, mix, clamp, glowMat, obstacles } from './kit.js'
import { heightAt } from './places.js'

const { smoothstep } = T.MathUtils
const down = V(0, -1, 0),
  axis = V(),
  bend = V(),
  delta = V()
const joint = V(),
  origin = V(),
  end = V(),
  pole = V()
const pose = new T.Quaternion(),
  angles = new T.Euler()

// Two-bone IK. Project the preferred bend direction into the plane
// perpendicular to the endpoint. The wrist / sole is always the constraint.
function link(bone, a, b, rest) {
  delta.subVectors(b, a)
  bone.position.copy(a)
  bone.scale.y = delta.length() / rest
  bone.quaternion.setFromUnitVectors(down, delta.normalize())
}
function limb(top, bottom, upper, lower, reach) {
  axis.subVectors(end, origin)
  const d = Math.max(0.001, axis.length())
  axis.divideScalar(d)
  bend.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize()
  const mid = 0.5 * (d + (upper * upper - lower * lower) / d)
  const height = Math.sqrt(Math.max(0, reach * reach - mid * mid))
  joint.copy(origin).addScaledVector(axis, mid).addScaledVector(bend, height)
  link(top, origin, joint, upper)
  link(bottom, joint, end, lower)
}

// A hand can extend past the collision radius. Compress only the depth
// of the first-person layer when against a wall, leaving the perspective
// and the mutual occlusion of the shaft, fingers and clothes unchanged.
function foreground(view) {
  const offset = { value: 0 }
  const materials = new Set()
  view.traverse((o) => {
    if (o.material) materials.add(o.material)
  })
  for (const material of materials) {
    const init = material.onBeforeCompile
    const key = material.customProgramCacheKey()
    material.customProgramCacheKey = () => key + '-wearer'
    material.onBeforeCompile = (shader, renderer) => {
      init.call(material, shader, renderer)
      shader.uniforms.closeWall = offset
      const marker = material.isShaderMaterial
        ? 'gl_Position=projectionMatrix*pos;'
        : '#include <project_vertex>'
      shader.vertexShader =
        'uniform float closeWall;\n' +
        shader.vertexShader.replace(marker, marker + '\n gl_Position.z-=closeWall*gl_Position.w;')
    }
  }
  return (s) => {
    let gap = 0.94
    for (const o of obstacles) {
      if (o.tag === 'cat') continue
      gap = Math.min(gap, Math.max(Math.abs(s.x - o.x) - o.w, Math.abs(s.z - o.z) - o.d))
    }
    offset.value = 0.39 * (1 - smoothstep(gap, 0.22, 0.94))
  }
}

export function firstPerson() {
  const rig = puppet(),
    body = jacket(rig)
  const arms = [-1, 1].map((side) => sleeve(rig, side))
  const legs = [-1, 1].map((side) => trousers(rig, side))
  const umbrella = playerUmbrella(arms[1].palm)
  const items = provisions()
  arms[1].palm.add(items.holder)
  const view = rig.skinMesh(glowMat(0.22, 0.34, { side: T.DoubleSide }))
  // Layer 3 is excluded from mirrors. Layer 2 supplies moving shadows;
  // only the shadow camera sees the head and neck.
  view.layers.set(3)
  view.layers.enable(2)
  view.frustumCulled = false
  const shield = foreground(view)
  const head = new T.Mesh(new T.CapsuleGeometry(0.119, 0.152, 4, 10))
  head.layers.set(2)
  view.add(head)
  for (const leg of legs) {
    leg.shade = contactShadow(0.292, 0.48)
    leg.shade.layers.set(3)
    view.add(leg.shade)
  }
  scene.add(view)
  const target = V()
  return (s, camera) => {
    const lift = s.lift
    umbrella(s, lift)
    const prop = items.show(s, arms)
    view.visible = !s.photo
    const gait = Math.min(1, Math.hypot(s.stepX, s.stepZ))
    const run = smoothstep(s.speed, 3.32, 5.77)
    const seated = s.mode === 'sit' || !!s.seat,
      riding = s.mode === 'ride'
    const motion = Number(!s.quietMotion)
    const crouch = s.petView?.amount || 0
    s.body = {
      visible: view.visible,
      pose: seated
        ? 'sit'
        : riding
          ? 'ride'
          : crouch > 0
            ? 'crouch'
            : gait < 0.04
              ? 'stand'
              : run > 0.5
                ? 'run'
                : 'walk',
      grip: s.photo ? 0 : +lift.toFixed(2),
      stride: +(gait * sin(s.stride)).toFixed(3),
      petHand: s.petView ? (s.petView.left ? 'left' : 'right') : undefined,
      prop: prop?.id,
    }
    if (!view.visible) return
    shield(s)
    view.position.copy(camera.position)
    view.rotation.y = s.yaw
    const bob = camera.position.y - s.eye
    const floor =
      (riding
        ? 0.484
        : s.region
          ? ground(s, s.x, s.z) + 0.014
          : heightAt(s.x, s.z) + (s.room?.kind === 'home' ? 0.11 : s.inside || s.room ? 0.045 : 0.014)) -
      camera.position.y
    const breath = motion * 0.003 * sin(s.t * 1.91)
    const swing = sin(s.stride),
      phase = cos(s.stride)
    const hipY = seated ? -0.571 : Math.min(-0.552, floor + 0.876 - crouch * 0.545)
    const angleDown = smoothstep(-s.pitch, 0.08, 1.32)
    const hipZ = (seated ? 0.092 : 0.119) + crouch * 0.057 + (seated ? 0.13 : 0.18) * angleDown
    const lean = seated ? 0.02 : 0.06 + run * 0.078 + crouch * 0.19
    body.position.set(0, hipY, hipZ)
    body.scale.y = (-hipY - 0.197 + breath) / 0.51
    body.rotation.set(-lean, -swing * gait * 0.058, motion * 0.021 * phase * gait)
    head.position.set(0, -0.075, hipZ - 0.078)
    for (const { side, thigh, shin, shoe, shade } of legs) {
      const stride = side * swing * (0.27 + run * 0.115)
      const up = Math.max(0, side * phase) * gait
      const stepX = side * Math.max(-0.042, side * s.stepX * stride * 0.6),
        stepZ = s.stepZ * stride
      origin.set(side * 0.095, hipY, hipZ)
      end.set(
        side * (seated ? 0.165 : 0.125 + crouch * 0.094) + stepX,
        floor + 0.087 + up * (0.092 + run * 0.09),
        seated ? -0.293 + side * 0.033 : -0.021 + side * 0.029 + stepZ + crouch * 0.076,
      )
      pole.set(side * (0.16 + crouch * 0.83), 0, -1)
      // Sample the sloping bridge where each foot lands, not at the eye.
      const px = s.x + end.x * cos(s.yaw) + end.z * sin(s.yaw)
      const pz = s.z - end.x * sin(s.yaw) + end.z * cos(s.yaw)
      const slope = px > -32 && px < -22 && heightAt(px, pz) > 0.032 ? -0.048 * (px + 27) : 0
      if (slope) end.y += heightAt(px, pz) - heightAt(s.x, s.z)
      limb(thigh, shin, 0.414, 0.415, seated ? 0.48 : 0.403)
      shoe.position.copy(end)
      shoe.rotation.set(
        -up * (0.26 + run * 0.23) - slope * sin(s.yaw),
        -side * 0.125 - 0.22 * s.stepX,
        slope * cos(s.yaw),
        'YXZ',
      )
      shade.position.set(end.x, end.y - 0.079 - up * (0.092 + run * 0.09), end.z - 0.053)
      shade.rotation.set(-Math.PI / 2 - slope * sin(s.yaw), 0, slope * cos(s.yaw), 'ZXY')
      shade.scale.setScalar(1 - up * 0.63)
    }
    const portrait = clamp((1.52 - camera.aspect) / 1.09, 0, 1)
    const sway = gait * motion * swing
    for (const { side, upper, lower, palm, wrist, pose: curl } of arms) {
      const right = side > 0,
        grip = right ? lift : 0
      const raise = smoothstep(grip, 0.12, 0.97)
      const walk = -side * swing * s.stepZ
      const rest = seated ? 1 : crouch
      const petting = s.petView?.contact && right !== s.petView.left && !grip
      const bobHand = motion * 0.008 * phase * gait
      origin.set(side * 0.207, -0.218 + breath, hipZ - 0.032 - lean * 0.22 - side * 0.026 * walk)
      // Rest the hands at the thighs. The leading foot and opposite hand
      // advance together, with the elbow folding higher at running speed.
      end.set(
        side * (0.259 + run * 0.027),
        -0.793 + walk * walk * 0.065 + run * 0.14 + breath,
        -0.047 + walk * (0.18 + run * 0.063) - run * 0.077 + angleDown * 0.089,
      )
      end.lerp(
        target.set(side * (seated ? 0.143 : 0.236), seated ? -0.436 : -0.623, seated ? -0.055 : -0.072),
        rest,
      )
      palm.rotation.set(
        -1.206 + walk * 0.36 + run * 0.46 - side * 0.015,
        side * 0.053,
        side * 0.03,
        'ZXY',
      )
      pose.setFromEuler(angles.set(-0.28, -side * 0.15, side * 1.42, 'ZXY'))
      palm.quaternion.slerp(pose, rest)
      if (petting) {
        const t = s.t - s.petTime
        const reach = smoothstep(t, 0.21, 0.72) * smoothstep(2.53 - t, 0.18, 0.61)
        pose.setFromEuler(angles.set(-0.32 - 0.064 * sin(6.4 * t), side * 1.04, side * 1.65, 'YXZ'))
        palm.quaternion.slerp(pose, reach)
        target.copy(s.petView.contact).sub(view.position).applyAxisAngle(T.Object3D.DEFAULT_UP, -s.yaw)
        target.x += side * 0.028
        target.y += 0.043
        target.z = Math.max(-0.79, target.z)
        target.add(delta.set(0.009 * side, -0.01, 0.166).applyQuaternion(pose))
        end.lerp(target, reach)
      }
      if (right && grip > 0) {
        const pitch = clamp(s.pitch, -0.53, 0.19)
        pose.setFromEuler(
          angles.set(
            0.156 + s.wind * 0.047 - 0.035 * portrait,
            0.236,
            0.185 - 0.102 * portrait + 0.016 * sway,
            'ZXY',
          ),
        )
        palm.quaternion.slerp(pose, smoothstep(grip, 0.02, 0.73))
        // Grip and wrist use one local coordinate system even in portrait.
        // Keep the hand below the horizon when the player turns their head.
        const x = mix(0.264, 0.096, portrait) + 0.011 * sway + angleDown * 0.05
        target.set(
          x,
          -0.15 + pitch * 0.38 + breath + bobHand - bob * 0.28,
          -0.481 + 0.019 * sway + angleDown * 0.124,
        )
        target.add(delta.copy(wrist).applyQuaternion(palm.quaternion))
        end.lerp(target, raise)
      }
      const holding = prop?.side === side
      if (holding) {
        const { lift, taste, drink } = prop
        const pitch = clamp(s.pitch, -0.44, 0.24)
        pose.setFromEuler(
          angles.set(
            (drink ? 0.05 : -0.14) + (drink ? 1.05 : 0.12) * taste,
            side * 0.22,
            side * (0.09 + 0.026 * sway),
            'ZXY',
          ),
        )
        palm.quaternion.slerp(pose, lift)
        target.set(
          side * mix(mix(0.249, 0.112, portrait), 0.072, taste) + 0.009 * sway,
          -0.19 + pitch * 0.36 + breath + bobHand + 0.064 * taste,
          -0.478 + 0.17 * angleDown + 0.21 * taste,
        )
        target.add(delta.copy(wrist).applyQuaternion(palm.quaternion))
        end.lerp(target, lift)
      }
      curl(
        holding
          ? (prop.drink ? 0.72 : prop.id === 8 ? 0.94 : 0.68) * prop.lift
          : smoothstep(grip, 0, 0.37),
        rest,
      )
      palm.position.copy(end).sub(delta.copy(wrist).applyQuaternion(palm.quaternion))
      const stretch = petting ? crouch : 0
      lower.scale.x = lower.scale.z = 1 - 0.12 * stretch
      pole.set(side * (0.34 + raise * 0.42 + stretch * 0.52 + (holding ? 0.52 : 0)), -0.67, 1)
      limb(upper, lower, 0.329, 0.303, 0.34)
    }
  }
}
