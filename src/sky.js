import * as T from 'three'
import {
  V,
  scene,
  rnd,
  sin,
  cos,
  pi,
  TAU,
  clamp,
  canvas,
  texture,
  lighting,
  mix,
  smallDevice,
  mobile,
} from './kit.js'

// A painted cylindrical horizon. Each cloud has its own underside, light and wisps.
function panorama(c, w, h) {
  const puff = (x, y, rx, ry, col) => {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, TAU)
    c.fill()
  }
  for (let i = 0; i < 65; i++) {
    const x = rnd(0, w),
      y = rnd(350, 905),
      r = rnd(14, 72) * (y < 530 ? 0.55 : 1)
    for (let j = 0; j < 13; j++)
      puff(x + r * rnd(-4, 4), y + r * rnd(-0.5, 0.55), rnd(0.4, 3) * r, rnd(0.02, 0.11) * r, '#fffcff44')
    let tops = []
    for (let j = -7; j <= 7; j++) {
      let a = x + r * j * 0.4,
        b = r * rnd(0.26, 1.02) * (1.5 - Math.abs(j) / 6)
      let t = y - r * 0.17 - b * 0.58
      puff(a, t, b * 1.12, b, '#fbfdff')
      for (let k = 0; k < 7; k++) {
        let q = rnd(pi, TAU),
          v = rnd(0.15, 0.45) * b
        puff(a + b * cos(q), t + b * sin(q), v, v * rnd(0.63, 1), '#fffefc')
      }
      tops.push([a, t, b])
    }
    for (let [a, t, b] of tops) {
      puff(a - b * 0.19, t + b * 0.5, b * 1.02, b * 0.65, '#e5f3ff')
      puff(a - b * 0.42, t + b * 0.69, b * 1.05, b * 0.49, '#daedff')
      puff(a, y, b * 1.61, b * 0.21, '#d9edff')
    }
    for (let j = 0; j < 6; j++)
      puff(
        x + r * rnd(-2, 2),
        y + r * rnd(-0.2, 0.25),
        rnd(0.5, 2.1) * r,
        rnd(0.02, 0.1) * r,
        '#fffdfaac',
      )
  }
}
function mountain(c, w, h) {
  // Summit and branching ravines, seen from across the bay.
  const peak = 118,
    base = 890,
    cx = w * 0.5
  const outline = (x) => {
    let f = Math.abs((x - cx) / 1250)
    return (
      peak +
      Math.max(0, (1 - Math.exp(-1.95 * (f - 0.092))) * 960) +
      sin(x * 0.01) * 5 +
      sin(x * 0.08) * 3 +
      sin(x * 0.21) * 1.7
    )
  }
  c.beginPath()
  c.moveTo(0, h)
  for (let i = 0; i < w; i++) c.lineTo(i, outline(i))
  c.lineTo(w, h)
  c.closePath()
  c.clip()
  const grad = c.createLinearGradient(0, peak, 0, base)
  grad.addColorStop(0, '#7488bb')
  grad.addColorStop(0.55, '#7d9bc6')
  grad.addColorStop(0.95, '#c3dcee')
  c.fillStyle = grad
  c.fillRect(0, 0, w, h)
  function streak(x1, y1, x2, y2, wd, col) {
    c.beginPath()
    c.moveTo(x1 - wd / 2, y1)
    c.quadraticCurveTo(mix(x1, x2, 0.34), mix(y1, y2, 0.56), x2, y2)
    c.lineTo(x1 + wd / 2, y1)
    c.fillStyle = col
    c.fill()
  }
  for (let i = 0; i < 840; i++) {
    let x = rnd(-1, 1),
      a = cx + x * 220,
      b = cx + x * rnd(540, 1500)
    streak(a, 76, b, rnd(570, 900), rnd(6, 100), x > 0 ? '#f2e4ff24' : '#394c8325')
  }
  c.fillStyle = '#fbfcff'
  c.fillRect(0, 0, w, 225)
  for (let i = -410; i <= 410; i += 2) {
    const x = cx + i,
      f = i / 410,
      y = outline(x),
      t = 360 + sin(i * 0.04) * 28 + sin(i * 0.099) * 21 + rnd(-24, 20)
    const snow = i < 0 && sin(i * 0.077) < 0.56 ? '#c2d7f4' : '#fffefb'
    streak(x, Math.min(187, y - 4), x + f * 380 + rnd(-15, 15), t + rnd(-50, 120), rnd(3, 29), snow)
  }
  for (let i = 0; i < 180; i++) {
    const f = rnd(-1, 1)
    streak(
      cx + f * 595,
      rnd(438, 637),
      cx + f * 135,
      rnd(163, 404),
      rnd(3, 30),
      f < 0 ? '#617fb370' : '#91abc956',
    )
  }
  const m = c.createLinearGradient(0, 200, 0, 870)
  m.addColorStop(0, '#d9edff00')
  m.addColorStop(0.7, '#cee4f465')
  m.addColorStop(1, '#c9e5f6')
  c.fillStyle = m
  c.fillRect(0, 0, w, h)
}
function hills(c, w, h) {
  for (let k = 0; k < 4; k++) {
    c.fillStyle = ['#a8c6dc', '#8ab1cf', '#7ba3ba', '#6493a8'][k]
    c.beginPath()
    c.moveTo(0, h)
    let y = 0
    for (let x = 0; x <= w; x++) {
      const a = (x / w) * TAU
      y = y * 0.86 + rnd(-2, 2)
      const v =
        160 -
        52 * cos(a * 2) +
        32 * sin(a * 9 + k * 2) +
        40 * sin(a * 16 - k * 4) +
        11 * cos(a * 57 + k) +
        7 * sin(a * 113) +
        4 * cos(a * 170) +
        y +
        36 * k
      c.lineTo(x, v)
    }
    c.lineTo(w, h)
    c.closePath()
    c.fill()
  }
}
const uniforms = {
  cloud: {
    value: texture(
      smallDevice
        ? canvas(4096, 512, (c) => {
            c.scale(0.5, 0.5)
            panorama(c, 8192, 1024)
          })
        : canvas(8192, 1024, panorama),
      true,
    ),
  },
  mount: { value: texture(canvas(2560, 1024, mountain)) },
  ridge: { value: texture(canvas(4096, 512, hills), true) },
  high: { value: new T.Color() },
  low: { value: new T.Color() },
  haze: { value: new T.Color() },
  wash: { value: new T.Color() },
  sea: { value: new T.Color() },
  deep: { value: new T.Color() },
  time: { value: 0 },
  night: { value: 0 },
  sun: { value: V() },
}
const sky = new T.Mesh(
  new T.SphereGeometry(280, 48, 24),
  new T.ShaderMaterial({
    uniforms,
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
 varying vec3 v;
 void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
    fragmentShader: `
 uniform sampler2D cloud,mount,ridge;
 uniform vec3 high,low,haze,wash,sun;
 uniform float time,night;
 varying vec3 v;
 float hash(vec2 p){vec3 j=fract(p.xyx*vec3(.1031,.103,.0973));j+=dot(j,j.yzx+33.33);return fract((j.x+j.y)*j.z);}
 void main(){
  vec3 d=normalize(v);
  float a=atan(d.x,-d.z), y=d.y;
  vec3 col=mix(haze,mix(low,high,smoothstep(.08,.82,y)),smoothstep(-.02,.32,y));
  float dt=distance(d,sun);
  vec2 stars=vec2(a,y)*132.;
  col+=night*night*step(.993,hash(floor(stars)))*(1.-smoothstep(.0,.28,length(fract(stars)-.5)))*smoothstep(.12,.44,y);
  col+=vec3(1.,.74,.45)*(.21/(.05+dt*6.)+(1.-smoothstep(.031,.039,dt))*3.);
  vec4 clouds=texture2D(cloud,vec2(.5+a/6.2832+time*.00043,(y+.015)*1.18));
  col=mix(col,clouds.rgb*wash,clouds.a*.91*(1.-smoothstep(.66,.9,y)));
  vec2 uv=vec2(.5+(a-.116)/.986,(y+.017)*2.84);
  vec4 peak=texture2D(mount,uv);
  col=mix(col,peak.rgb*wash,peak.a*smoothstep(.0,.15,y)*step(uv.y,1.)*step(abs(uv.x-.5),.5));
  vec4 hill=texture2D(ridge,vec2(a/6.2832+.5,(y+.025)*6.));
  col=mix(col,hill.rgb*wash,hill.a*step(y,.12)*smoothstep(-.074,-.001,y)*.9);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`,
  }),
)
// Let the depth test reject sky pixels behind buildings and foliage on phones.
// Keep the sea after the sky because it extends beyond the sky sphere.
sky.renderOrder = mobile ? 1 : -100
scene.add(sky)
// One planar reflection for the bay and river, both at the same elevation.
// Oblique clipping keeps the terrain below the surface out of the reflection.
const mirror = new T.PerspectiveCamera()
const reflection = new T.WebGLRenderTarget(720, 428, { depthBuffer: true })
const plane = new T.Plane(),
  clip = new T.Vector4(),
  corner = new T.Vector4()
Object.assign(uniforms, {
  reflected: { value: reflection.texture },
  reflectedVP: { value: new T.Matrix4() },
  reflectionWeight: { value: 0 },
})
const water = new T.ShaderMaterial({
  uniforms,
  vertexShader: `
 varying vec3 pos;
 void main(){pos=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}
 `,
  fragmentShader: `
 uniform float time,night;
 uniform vec3 sea,deep,haze,sun,wash;
 uniform sampler2D reflected;
 uniform mat4 reflectedVP;
 uniform float reflectionWeight;
 varying vec3 pos;
 float hash(vec2 p){vec3 r=fract(p.xyx*vec3(.1031,.103,.0973));r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);}
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
   vec2 p=pos.xz;
   float d=length(pos-cameraPosition);
   vec2 q=p*vec2(1.6,14.)+vec2(.03,-.59)*time;
   float n=noise(q+noise(p*3.+time*.32)*2.2)*.7+noise(q*.42+time*.96)*.3;
   vec3 col=mix(sea,deep,smoothstep(6.,60.,d)+.15*(n-.5));
   vec4 ref=reflectedVP*vec4(pos,1.);
   vec2 uv=ref.xy/ref.w*.5+.5+vec2((n-.5)*.027,(noise(q*.62)-.5)*.075);
   vec3 refl=texture2D(reflected,clamp(uv,.001,.999)).rgb;
   float bank=1.-smoothstep(.05,2.8,min(abs(p.x+23.),abs(p.x+31.)));
   float river=step(-41.,p.y);
   col*=1.-.34*bank*river;
   col=mix(col,refl*vec3(.88,.94,.99),reflectionWeight*mix(.31,.61,river)*(.83+.17*n));
   col+=wash*(.042*smoothstep(.54,.62,n)+.105*smoothstep(.68,.71,n)+.54*smoothstep(.8,.875,n));
   // The band of reflected light narrows as the eye approaches water level.
   vec3 toEye=normalize(cameraPosition-pos);
   vec3 rippleNormal=normalize(vec3(.18*(noise(q.yx*.32)-.5),1.,.44*(n-.5)));
   vec3 halfDir=normalize(sun+toEye);
   float glint=max(0.,dot(halfDir,rippleNormal));
   float shine=.21*pow(glint,90.)+2.5*pow(glint,1200.);
   col+=mix(vec3(1.,.73,.39),vec3(.66,.78,1.),night*night)*shine*mix(1.,.36,river);
   col=mix(col,haze,smoothstep(90.,370.,d)*.5);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`,
})
let lastReflection = -1
export function reflect(renderer, camera, s) {
  const proximity = Math.min(Math.abs(s.x + 27) - 4, s.z + 41)
  const weight = 1 - T.MathUtils.smoothstep(proximity, 6, 15)
  uniforms.reflectionWeight.value = 0
  if (weight <= 0 || s.low || s.pitch > 0.65) return
  uniforms.reflectionWeight.value = weight
  if (
    s.t - lastReflection < 0.041 &&
    lastReflection >= 0 &&
    !renderer.shadowMap.needsUpdate &&
    !s.photo &&
    Math.abs(mirror.rotation.y - camera.rotation.y) < 0.04 &&
    Math.abs(mirror.rotation.x + camera.rotation.x) < 0.04 &&
    Math.hypot(mirror.position.x - s.x, mirror.position.z - s.z) < 0.23
  )
    return
  lastReflection = s.t
  mirror.position.copy(camera.position)
  mirror.position.y = -2.2 - camera.position.y
  mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ')
  mirror.updateMatrixWorld(true)
  mirror.projectionMatrix.copy(camera.projectionMatrix)
  uniforms.reflectedVP.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
  plane.setComponents(0, 1, 0, 1.092).applyMatrix4(mirror.matrixWorldInverse)
  clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
  const e = mirror.projectionMatrix.elements
  corner.set(Math.sign(clip.x) / e[0], Math.sign(clip.y) / e[5], -1, (1 + e[10]) / e[14])
  clip.multiplyScalar(2 / clip.dot(corner))
  e[2] = clip.x
  e[6] = clip.y
  e[10] = clip.z + 1
  e[14] = clip.w
  const previous = renderer.getRenderTarget()
  water.visible = false
  renderer.setRenderTarget(reflection)
  renderer.render(scene, mirror)
  renderer.setRenderTarget(previous)
  water.visible = true
}
export function waterAt(x, y, z, w, d) {
  const plane = new T.Mesh(new T.PlaneGeometry(w, d), water)
  if (mobile) plane.renderOrder = 2
  plane.rotation.x = -pi / 2
  plane.position.set(x, y, z)
  scene.add(plane)
}
export const sun = new T.DirectionalLight(),
  ambient = new T.HemisphereLight()
scene.add(sun, ambient, sun.target)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 48, bottom: -48, near: 5, far: 210 })
sun.shadow.mapSize.set(4096, 4096)
sun.shadow.bias = -0.00011
sun.shadow.normalBias = 0.031
sun.shadow.radius = 2
scene.fog = new T.FogExp2(0xcde5f4, 0.0176)
const palettes = [
  [
    '#1579d4',
    '#67c7fc',
    '#d6e9f8',
    '#fffefd',
    '#46acb5',
    '#326fa3',
    '#a8cbff',
    '#ffe2dc',
    '#ffe1b3',
    '#c0ddfa',
    0,
    1.53,
    4.27,
    [-0.728, 1.08, 0.26],
  ],
  [
    '#575ab1',
    '#ff8a71',
    '#ffdc98',
    '#ffbc96',
    '#d68c98',
    '#846caa',
    '#aba3e6',
    '#f0b6a1',
    '#ff9e52',
    '#fcada7',
    0.49,
    1.38,
    4.62,
    [0.405, 0.351, -0.956],
  ],
  [
    '#081437',
    '#274187',
    '#ac84b3',
    '#596699',
    '#346594',
    '#253966',
    '#7f91e7',
    '#bb81b2',
    '#a2c6ff',
    '#655e97',
    1,
    0.76,
    0.91,
    [0.21, 0.49, -0.97],
  ],
]
let last = -1
export function atmosphere(t, camera, clock, renderer) {
  uniforms.time.value = t
  sky.position.copy(camera.position)
  if (last === clock) return
  const i = Math.floor(clock),
    a = palettes[i],
    b = palettes[(i + 1) % 3],
    s = clock - i
  function color(k) {
    return new T.Color(a[k]).lerp(new T.Color(b[k]), s)
  }
  ;['high', 'low', 'haze', 'wash', 'sea', 'deep'].forEach((k, j) => uniforms[k].value.copy(color(j)))
  ambient.color.copy(color(6))
  ambient.groundColor.copy(color(7))
  sun.color.copy(color(8))
  scene.fog.color.copy(color(9))
  uniforms.night.value = mix(a[10], b[10], s)
  ambient.intensity = mix(a[11], b[11], s)
  sun.intensity = mix(a[12], b[12], s)
  const dir = V(...a[13])
    .lerp(V(...b[13]), s)
    .normalize()
  uniforms.sun.value.copy(dir)
  sun.position.copy(dir).multiplyScalar(100)
  sun.position.z += 4
  sun.target.position.z = 4
  lighting(uniforms.night.value)
  if (last === -1 || clock % 1 === 0 || Math.abs(last - clock) > 0.12)
    renderer.shadowMap.needsUpdate = true
  last = clock
}
