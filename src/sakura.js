import * as T from 'three'
import {
  V,
  TAU,
  sin,
  cos,
  clamp,
  canvas,
  texture,
  local,
  branch,
  detail,
  scene,
  smallDevice,
  mobile,
  effects,
} from './kit.js'
import { sun } from './sky.js'

// The pattern, branch growth and wind are independent of the town's random stream.
let seed = 48531
function rand(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + (seed / 4294967296) * (b - a)
}
function choose(array) {
  return array[Math.floor(rand(0, array.length))]
}

export const bark = new T.MeshLambertMaterial({
  vertexColors: true,
  map: texture(
    canvas(256, 384, (c, w, h) => {
      c.fillStyle = '#916962'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j < 490; j++) {
        const x = rand(0, w),
          y = rand(-120, h)
        c.strokeStyle = choose(['#552e3947', '#411d283a', '#ffdbb52c', '#34223642'])
        c.lineWidth = rand(0.45, 7)
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + rand(-7, 7), y + 42, x + rand(-11, 11), y + rand(30, 136))
        c.stroke()
      }
      for (let i = 0; i < 850; i++) {
        const x = rand(-12, w),
          y = rand(0, h),
          s = rand(1, 18)
        c.fillStyle = '#3621328c'
        c.fillRect(x, y, s, rand(0.4, 2.5))
        c.fillStyle = '#f2bf8d80'
        c.fillRect(x, y - 0.8, s * 0.86, 0.9)
      }
    }),
    true,
  ),
})

// Paint four irregular sprays. At close range each flower has a split tip,
// a rose centre and a tiny ring of anthers. Outer buds interrupt the silhouette.
function flowerMap() {
  const petal = new Path2D()
  petal.moveTo(0, 0)
  petal.bezierCurveTo(-0.24, -0.14, -0.73, -0.97, -0.125, -1)
  petal.lineTo(0, -0.84)
  petal.lineTo(0.105, -0.99)
  petal.bezierCurveTo(0.77, -0.91, 0.26, -0.14, 0, 0)
  const atlas = texture(
    canvas(1024, 1024, (c) => {
      function dot(x, y, r, col) {
        c.beginPath()
        c.arc(x, y, r, 0, TAU)
        c.fillStyle = col
        c.fill()
      }
      function flower(x, y, r, ink) {
        c.save()
        c.translate(x, y)
        c.rotate(rand(0, TAU))
        c.scale(r, r * rand(0.62, 1))
        for (let i = 0; i < 5; i++) {
          c.rotate(TAU / 5)
          c.fillStyle = i === 1 ? '#ffebf4' : ink
          c.fill(petal)
        }
        dot(0, 0, 0.198, '#ef839f')
        dot(0, 0, 0.085, '#c6536e')
        if (r > 11)
          for (let j = 0; j < 6; j++) dot(cos(j * 1.047) * 0.31, sin(j * 1.047) * 0.31, 0.056, '#ffcf79')
        c.restore()
      }
      for (let tile = 0; tile < 4; tile++) {
        c.save()
        c.translate(256 + (tile % 2) * 512, 256 + Math.floor(tile / 2) * 512)
        const clusters = []
        for (let j = 0; j < 20; j++) {
          const a = j * 2.4 + tile,
            rad = Math.sqrt(j / 20) * rand(118, 213)
          const x = cos(a) * rad,
            y = sin(a) * rad * [0.56, 0.88, 0.71, 0.97][tile]
          const width = Math.min(234 - Math.max(Math.abs(x), Math.abs(y)), rand(25, 62))
          c.beginPath()
          c.moveTo(0, 35)
          c.quadraticCurveTo(x * 0.42, y * 0.92, x, y)
          c.lineWidth = rand(1, 3.2)
          c.strokeStyle = '#925269'
          c.stroke()
          clusters.push([x, y, width])
        }
        for (let [x, y, w] of clusters) {
          for (let i = 0; i < 25; i++) {
            let a = rand(0, TAU),
              r = w * Math.sqrt(rand())
            dot(
              x + cos(a) * r,
              y + sin(a) * r,
              rand(2, 16),
              choose(['#de7099', '#ffc4d2', '#ea92b4', '#ffd6ec']),
            )
          }
        }
        for (let [x, y, w] of clusters) {
          for (let i = 0; i < 10; i++) {
            const a = i * 2.4,
              rad = Math.sqrt(i / 10) * w
            flower(
              x + rad * cos(a),
              y + rad * sin(a),
              rand(6, 17),
              choose(['#ffeff5', '#ffd4de', '#fff8f4', '#ffdde9', '#fff5f6', '#ffc0ce']),
            )
          }
          flower(x, y, rand(15, 23), '#fffefa')
        }
        c.restore()
      }
    }),
  )
  atlas.anisotropy = 1
  return atlas
}

const patches = new Map()
function pushFlower(p, r, n, tone) {
  const key = Math.floor(p.x / 22) + ',' + Math.floor(p.z / 22)
  if (!patches.has(key)) patches.set(key, [])
  patches.get(key).push({ p, r, n, tone, roll: rand(0, TAU), tile: Math.floor(rand(0, 4)) })
}

export function cherry(size) {
  const base = local(0, 0, 0)
  // Keep the low canopy clear of the festival banners along the west sidewalk.
  const banner = Math.abs(base.x + 3.69) < 0.1 && [5, 33, -23].some((z) => Math.abs(z - base.z) < 3.2)
  const at = (x, y, z) => {
    const p = local(x * size, y * size, z * size)
    if (banner && y > 2) p.y += 0.83 * clamp((p.z - base.z) * 0.94, 0, 1)
    return p
  }
  const hue = choose(['#c9a594', '#daa69a', '#f9bd9f', '#c8a2a0'])
  const grow = (path, width, sides = 7) => {
    if (sides >= 7 && path.length > 3) {
      const curve = new T.CatmullRomCurve3(path)
      path = curve.getPoints(2 * (path.length - 1))
      width = path.map((_, j) => (j % 2 ? (width[(j - 1) / 2] + width[(j + 1) / 2]) * 0.5 : width[j / 2]))
    }
    branch(
      path,
      width.map((v) => v * size),
      sides < 5 ? detail : bark,
      sides < 5 ? '#774855' : hue,
      sides,
    )
  }
  const drift = rand(-0.23, 0.23),
    rotation = rand(0, TAU)
  const foot = at(0, -0.034, 0),
    fork = at(drift, 1.5, rand(-0.17, 0.17))
  const shoulder = at(drift - 0.23, 2.38, 0.16)
  grow(
    [
      foot,
      at(0.046, 0.34, -0.06),
      at(drift * 0.59, 0.87, -0.06),
      fork,
      shoulder,
      at(0.05, 3.18, 0.24),
      at(-0.12, 4.81, 0),
    ],
    [0.356, 0.246, 0.223, 0.209, 0.163, 0.124, 0.025],
    12,
  )
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + rotation,
      d = rand(0.43, 0.9)
    grow(
      [
        at(0.024, 0.43, -0.053),
        at(0.28 * cos(a), 0.102, 0.28 * sin(a)),
        at(d * cos(a), -0.032, d * sin(a)),
      ],
      [0.12, 0.083, 0.014],
      6,
    )
  }

  const shade = choose(['#ff9fc6', '#ffadcb', '#ffb7c6', '#ffadc3'])
  function spray(center, extent, amount) {
    const w = extent * size,
      angle = rand(0, TAU)
    for (let i = 0; i < amount; i++) {
      const a = angle + i * 2.39996,
        d = Math.sqrt(i / amount)
      const px = d * cos(a),
        pz = d * sin(a),
        py = rand(-0.42, 0.53) - d * d * 0.25
      const centerPoint = center.clone().addScaledVector(V(px, py, pz), w)
      const col = new T.Color(shade).lerp(
        new T.Color('#fff6f5'),
        clamp(0.43 + py * 0.68 + (center.y / size - 4.6) * 0.126 + rand(-0.16, 0.14), 0, 1),
      )
      const r = w * rand(0.85, 1.53) * (i >= amount - 3 ? 0.56 : 1)
      const n = V(px, 0.51 + py * 1.45, pz).normalize()
      pushFlower(centerPoint, r, n, col)
    }
  }

  // Grow open forks with one climbing leader, a side branch and a drooping spur.
  const arms = 9
  for (let j = 0; j < arms; j++) {
    const a = j * 2.39996 + rotation + rand(-0.21, 0.21)
    const distance = j === 8 ? 0.51 : rand(2.06, 3.11) * (j > 5 ? 0.65 : 1)
    const h = 4.02 + j * 0.273 + rand(-0.39, 0.4)
    const point = (r, y, d = 0) => at(r * cos(a) - d * sin(a), y, r * sin(a) + d * cos(a))
    const node = j < 3 ? fork : shoulder,
      bend = rand(-0.35, 0.35)
    const knee = point(0.46 * distance, h * 0.68, bend),
      tip = point(distance, h)
    const elbow = point(0.76 * distance, h - rand(0.24, 0.53), bend - 0.13)
    grow(
      [node, point(0.25 * distance, node.y / size + 0.46, bend * 0.34), knee, elbow, tip],
      [0.124, 0.101, 0.078, 0.046, 0.01],
    )
    spray(tip, rand(0.85, 1.08), smallDevice ? 10 : 14)
    for (let side of [-1, 1]) {
      const reach = rand(0.55, 1.08) * side
      const y = h + rand(-0.69, 0.64)
      const mid = point(0.67 * distance, y - 0.54, bend + reach * 0.57)
      const end = point(0.84 * distance, y, reach)
      grow([knee, mid, end], [0.056, 0.032, 0.006], 5)
      spray(end, rand(0.59, 0.92), smallDevice ? 6 : 9)
      const bud = point(distance + rand(-0.18, 0.46), y - rand(0.12, 0.58), reach * 1.21)
      grow([mid, point(0.86 * distance, y - 0.29, reach * 0.91), bud], [0.028, 0.016, 0.004], 4)
      spray(bud, 0.42, 4)
    }
    const low = h - rand(0.34, 1.13)
    const trail = point(distance + 0.59, low, 0.19)
    grow([elbow, point(distance + 0.18, low + 0.18, 0.25), trail], [0.032, 0.018, 0.003], 4)
    spray(trail, 0.51, 6)
    const drape = point(distance + 0.72, low - 0.31, 0.25)
    grow([trail, drape], [0.009, 0.002], 4)
    spray(drape, 0.24, 4)
  }
  spray(at(0, 4.725, 0), 1.113, 16)
}

// Grow each curved blossom patch around its own centre. Parallel transport
// from the underside avoids a singularity when looking straight up the trunk.
// The same vertex path is used from the shadow camera, with a sparser cutout.
const frame = `
 #include <uv_vertex>
 vMapUv=(vMapUv+vec2(mod(crown.w,2.),floor(crown.w*.5)))*.5;
 vec3 center=instanceMatrix[3].xyz;
 vec3 eye=isOrthographic?vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z):normalize(cameraPosition-center);
 vec3 right=normalize(vec3(1.-eye.x*eye.x/max(.0001,1.-eye.y),eye.x,-eye.x*eye.z/max(.0001,1.-eye.y)));
 mat3 basis=mat3(right,cross(eye,right),eye);
 mat3 cluster=mat3(instanceMatrix);
 float size=length(cluster[0]);
`
const sway = `
 // Less opaque fringe blooms transmit light even when they cover the sky.
 #ifdef CROWN_DEPTH
   vec3 offset=basis*cluster*position*.725;
 #else
   vec3 offset=basis*cluster*position;
 #endif
 float wind=sin(center.x*.65+center.z*.5-breeze*1.9)+.44*sin(center.y*2.1+center.z*.84-breeze*3.04);
 offset+=vec3(.042,.015,.023)*wind*smoothstep(2.,5.,center.y);
 vec3 transformed=transpose(cluster)*offset/(size*size);
`
export function plantCrowns() {
  const map = flowerMap()
  const mat = new T.MeshLambertMaterial({ map, alphaTest: 0.42, side: T.DoubleSide })
  const depth = new T.MeshDepthMaterial({
    map,
    depthPacking: T.RGBADepthPacking,
    alphaTest: 0.69,
    side: T.DoubleSide,
  })
  depth.defines = { ...depth.defines, CROWN_DEPTH: 1 }
  mat.userData.canopy = true
  const breeze = { value: 0 },
    toward = { value: V() },
    sunlight = { value: 1 }
  effects.push((s) => {
    breeze.value = s.gust * (s.quietMotion ? 0.28 : 1)
    sunlight.value = (1 - 0.94 * s.night) * (1 - 0.88 * s.cloud)
    toward.value.subVectors(sun.position, sun.target.position).normalize()
  })
  for (const material of [mat, depth]) {
    material.customProgramCacheKey = () => (material === mat ? 'sakura' : 'sakura-depth')
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { breeze, toward, sunlight })
      shader.vertexShader =
        'attribute vec4 crown; uniform float breeze;\n' +
        shader.vertexShader
          .replace('#include <uv_vertex>', frame)
          .replace('#include <begin_vertex>', sway)
      if (material !== mat) return
      shader.vertexShader =
        'varying float through; uniform vec3 toward;\n' +
        shader.vertexShader.replace(
          '#include <defaultnormal_vertex>',
          `
      vec3 tuftNormal=normalize(crown.xyz+.81*basis*cluster*vec3(normal.xy,0.)/size+vec3(0.,.22,0.));
      vec3 transformedNormal=mat3(viewMatrix)*tuftNormal;
      through=(.45+.55*max(0.,dot(eye,-toward)))*smoothstep(-.83,.84,dot(tuftNormal,toward));
    `,
        )
      shader.fragmentShader =
        'varying float through;uniform float sunlight;\n' +
        shader.fragmentShader
          .replace(
            '#include <normal_fragment_begin>',
            '#include <normal_fragment_begin>\nnormal*=faceDirection;',
          )
          .replace(
            '#include <opaque_fragment>',
            `
       outgoingLight+=diffuseColor.rgb*(vec3(.082,.068,.098)+sunlight*through*vec3(.81,.5,.36));
       #include <opaque_fragment>
      `,
          )
    }
  }
  const transform = new T.Object3D()
  const crowns = []
  const silhouettes = new T.Scene()
  const still = depth.clone()
  still.defines = { ...depth.defines }
  still.onBeforeCompile = (shader) => {
    depth.onBeforeCompile(shader)
    shader.uniforms.breeze = { value: 0 }
  }
  still.colorWrite = false
  still.customProgramCacheKey = () => 'sakura-silhouette'
  for (const group of patches.values()) {
    const g = new T.PlaneGeometry(1, 1, 2, 2),
      pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.117 - 0.53 * (pos.getX(i) ** 2 + pos.getY(i) ** 2))
    g.computeVertexNormals()
    const data = new T.InstancedBufferAttribute(new Float32Array(group.length * 4), 4)
    g.setAttribute('crown', data)
    const mesh = new T.InstancedMesh(g, mat, group.length)
    group.forEach(({ p, r, n, tone, roll, tile }, i) => {
      transform.position.copy(p)
      transform.rotation.z = roll
      transform.scale.setScalar(r)
      transform.updateMatrix()
      mesh.setMatrixAt(i, transform.matrix)
      mesh.setColorAt(i, tone)
      data.setXYZW(i, n.x, n.y, n.z, tile)
    })
    mesh.receiveShadow = mesh.castShadow = true
    // Distant clusters can use the four corners of the same patch. Restore
    // the curved surface after each draw for the shared shadow geometry.
    if (mobile) {
      const full = g.index.count
      g.setIndex([...g.index.array, 0, 6, 2, 6, 8, 2])
      g.setDrawRange(0, full)
      mesh.computeBoundingSphere()
      mesh.onBeforeRender = (_, scene, camera) => {
        if (mesh.boundingSphere.distanceToPoint(camera.position) > 14) g.setDrawRange(full, 6)
      }
      mesh.onAfterRender = () => g.setDrawRange(0, full)
    }
    mesh.customDepthMaterial = depth
    scene.add(mesh)
    crowns.push(mesh)
    const clone = new T.InstancedMesh(g, still, 0)
    clone.instanceMatrix = mesh.instanceMatrix
    clone.count = group.length
    silhouettes.add(clone)
  }
  patches.clear()

  // The moving canopy and the buildings need different shadow coordinates.
  // Draw the flowers only when the sun shadow changes, then sample this depth buffer
  // with the same wind that moves the petals. The fast path shares one shadow map.
  const leafDepth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  leafDepth.compareFunction = T.LessEqualCompare
  leafDepth.minFilter = leafDepth.magFilter = T.LinearFilter
  const mask = new T.WebGLRenderTarget(1, 1, { depthTexture: leafDepth, format: T.RedFormat })
  const canopy = { value: leafDepth },
    movingShade = { value: false }
  let previous
  return {
    canopy,
    movingShade,
    breeze,
    prepare(renderer, s) {
      if (s.low) {
        if (movingShade.value) {
          for (const mesh of crowns) mesh.castShadow = true
          movingShade.value = false
          renderer.shadowMap.needsUpdate = true
          mask.setSize(1, 1)
        }
        if (previous !== -1) renderer.initRenderTarget(mask)
        previous = -1
        return
      }
      if (movingShade.value && previous === s.target && !renderer.shadowMap.needsUpdate) return
      if (!movingShade.value) {
        for (const mesh of crowns) mesh.castShadow = false
        movingShade.value = true
        renderer.shadowMap.needsUpdate = true
      }
      previous = s.target
      sun.updateMatrixWorld()
      sun.target.updateMatrixWorld()
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.updateMatrices(sun)
      const side = smallDevice ? 1024 : 2048
      mask.setSize(side, side)
      const oldTarget = renderer.getRenderTarget()
      const dirty = renderer.shadowMap.needsUpdate
      renderer.shadowMap.needsUpdate = false
      renderer.setRenderTarget(mask)
      renderer.render(silhouettes, sun.shadow.camera)
      renderer.setRenderTarget(oldTarget)
      renderer.shadowMap.needsUpdate = dirty
    },
  }
}
