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
  rainfall: { value: 0 },
  cover: { value: 0 },
  flash: { value: 0 },
  solar: { value: 1 },
  moon: { value: V() },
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
 uniform vec3 high,low,haze,wash,sun,moon;
 uniform float cover,flash,solar;
 uniform float time,night;
 varying vec3 v;
 float hash(vec2 p){vec3 j=fract(p.xyx*vec3(.1031,.103,.0973));j+=dot(j,j.yzx+33.33);return fract((j.x+j.y)*j.z);}
 float mist(vec2 p){
    vec2 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
    return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
 }
 void main(){
  vec3 d=normalize(v);
  float a=atan(d.x,-d.z), y=d.y;
  vec3 col=mix(haze,mix(low,high,smoothstep(.08,.82,y)),smoothstep(-.02,.32,y));
  float dt=distance(d,sun);
  vec2 stars=vec2(a,y)*132.;
  col+=night*night*step(.993,hash(floor(stars)))*(1.-smoothstep(.0,.28,length(fract(stars)-.5)))*smoothstep(.12,.44,y);
  float lunar=distance(d,moon);
  col+=vec3(.69,.82,1.)*night*night*(.047/(.08+3.*lunar)+1.15*(1.-smoothstep(.031,.033,lunar)));
  col+=solar*vec3(1.,.74,.45)*(.21/(.05+dt*6.)+(1.-smoothstep(.031,.039,dt))*3.);
  vec4 clouds=texture2D(cloud,vec2(.5+a/6.2832+time*.00043,(y+.015)*1.18));
  col=mix(col,clouds.rgb*wash,clouds.a*.91*(1.-smoothstep(.66,.9,y)));
  if(cover>.001){
   vec2 plane=d.xz/max(.09,y+.09)*2.4+time*vec2(.019,.009);
   float mass=mist(plane)*.58+mist(plane*2.5+1.5)*.29+mist(plane*6.7)*.13;
   vec3 grey=mix(haze,high,smoothstep(.0,.68,y)*.9)*(.64+.85*mass);
   col=mix(col,grey,cover*(.89+.11*mass));
   col+=flash*vec3(.23,.27,.33)*mass;
  }
  vec2 uv=vec2(.5+(a-.116)/.986,(y+.017)*2.84);
  vec4 peak=texture2D(mount,uv);
  col=mix(col,peak.rgb*wash,peak.a*(1.-.93*cover)*smoothstep(.0,.15,y)*step(uv.y,1.)*step(abs(uv.x-.5),.5));
  vec4 hill=texture2D(ridge,vec2(a/6.2832+.5,(y+.025)*6.));
  col=mix(col,hill.rgb*wash,hill.a*(1.-.65*cover)*step(y,.12)*smoothstep(-.074,-.001,y)*.9);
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
const waterMirror = new T.PerspectiveCamera()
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
 uniform float cover,rainfall;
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
   float drops=0.;
   if(rainfall>.008 && d<24.){
     for(int j=0;j<2;j++){
       vec2 cell=p*(1.66+float(j)*.58)+float(j)*19.;
       vec2 index=floor(cell);
       float h=hash(index);
       vec2 delta=fract(cell)-.5+.32*(vec2(h,hash(3.+index))-.5);
       float age=fract(time*1.74+h);
       float wave=length(delta)-age*.34;
       float ring=(1.-smoothstep(.007,.041,abs(wave)))*(1.-age)*smoothstep(0.,.085,age);
       drops+=ring;
     }
     drops*=rainfall*(1.-smoothstep(9.,24.,d));
   }
   float bank=1.-smoothstep(.05,2.8,min(abs(p.x+23.),abs(p.x+31.)));
   float river=step(-41.,p.y);
   col*=1.-.34*bank*river;
   col=mix(col,refl*vec3(.88,.94,.99),reflectionWeight*mix(.31,.61,river)*(.83+.17*n));
   col+=drops*vec3(.16,.21,.28);
   col+=wash*(.042*smoothstep(.54,.62,n)+.105*smoothstep(.68,.71,n)+.54*smoothstep(.8,.875,n));
   // The band of reflected light narrows as the eye approaches water level.
   vec3 toEye=normalize(cameraPosition-pos);
   vec3 rippleNormal=normalize(vec3(.18*(noise(q.yx*.32)-.5),1.,.44*(n-.5)));
   vec3 halfDir=normalize(sun+toEye);
   float glint=max(0.,dot(halfDir,rippleNormal));
   float shine=.21*pow(glint,90.)+2.5*pow(glint,1200.);
   col+=mix(vec3(1.,.73,.39),vec3(.66,.78,1.),night*night)*shine*(1.-cover)*mix(1.,.36,river);
   col=mix(col,haze,max(smoothstep(90.,370.,d)*.5,cover*smoothstep(9.,61.,d)));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`,
})
export function reflectionsEnabled(s) {
  return s.reflections === 'on' || (s.reflections === 'auto' && !s.low)
}
export function reflect(renderer, camera, s) {
  const proximity = Math.min(Math.abs(s.x + 27) - 4, s.z + 41)
  const weight = 1 - T.MathUtils.smoothstep(proximity, 6, 15)
  uniforms.reflectionWeight.value = 0
  if (weight <= 0 || !reflectionsEnabled(s) || s.pitch > 0.65) return
  uniforms.reflectionWeight.value = weight
  mirrorView(renderer, camera, s, waterMirror, reflection, uniforms.reflectedVP.value, -1.1, [water])
}
export function mirrorView(renderer, camera, s, mirror, target, vp, height, hide) {
  const lastReflection = mirror.userData.last ?? -1
  if (
    s.t - lastReflection < (s.low ? 0.082 : 0.037) &&
    mirror.aspect === camera.aspect &&
    mirror.fov === camera.fov &&
    mirror.userData.target === s.target &&
    Math.abs(mirror.userData.wet - s.wet) < 0.07 &&
    lastReflection >= 0 &&
    !renderer.shadowMap.needsUpdate &&
    !s.photo &&
    Math.abs(mirror.rotation.y - camera.rotation.y) < 0.04 &&
    Math.abs(mirror.rotation.x + camera.rotation.x) < 0.04 &&
    Math.hypot(mirror.position.x - s.x, mirror.position.z - s.z) < 0.23
  )
    return
  mirror.userData = { last: s.t, wet: s.wet, target: s.target }
  mirror.fov = camera.fov
  mirror.aspect = camera.aspect
  mirror.position.copy(camera.position)
  mirror.position.y = height * 2 - camera.position.y
  mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ')
  mirror.updateMatrixWorld(true)
  mirror.projectionMatrix.copy(camera.projectionMatrix)
  vp.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
  plane.setComponents(0, 1, 0, -height - 0.008).applyMatrix4(mirror.matrixWorldInverse)
  clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
  const e = mirror.projectionMatrix.elements
  corner.set(Math.sign(clip.x) / e[0], Math.sign(clip.y) / e[5], -1, (1 + e[10]) / e[14])
  clip.multiplyScalar(2 / clip.dot(corner))
  e[2] = clip.x
  e[6] = clip.y
  e[10] = clip.z + 1
  e[14] = clip.w
  const previous = renderer.getRenderTarget()
  for (const item of hide) item.visible = false
  renderer.setRenderTarget(target)
  renderer.render(scene, mirror)
  renderer.setRenderTarget(previous)
  for (const item of hide) item.visible = true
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
// Sky zenith, horizon, haze, cloud tint, sea, deep water, hemisphere sky
// and ground, sun, fog, night fraction, ambient power and direct power.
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
  ],
]

// Key colours are interpolated in linear space. Direction, cloud cover,
// street lamps and visibility change independently of the three T shortcuts.
const [day, sunset, night] = palettes
const dawn = [
  '#5464ab',
  '#fbaeb4',
  '#ffdfad',
  '#ffc9ad',
  '#9ea9cb',
  '#546b9e',
  '#adc3f5',
  '#ffdbc0',
  '#ffbf85',
  '#edbccc',
  0.48,
  1.34,
  3.25,
]
const morning = [
  '#428fd9',
  '#91d9fa',
  '#ffedda',
  '#fff6eb',
  '#6ebfc9',
  '#4384b2',
  '#c0ddff',
  '#ffe5da',
  '#ffe5c0',
  '#d0dff2',
  0.03,
  1.63,
  3.86,
]
const noon = [
  '#137cd8',
  '#57bffc',
  '#cee8ff',
  '#ffffff',
  '#46b9c4',
  '#206a9e',
  '#b3d8ff',
  '#ffede3',
  '#fff3d9',
  '#c5e3fc',
  0,
  1.56,
  4.02,
]
const blue = [
  '#1b2560',
  '#a763a3',
  '#ff996d',
  '#c87b91',
  '#846ab2',
  '#4b4797',
  '#9b99ea',
  '#ed8e9a',
  '#ff935c',
  '#b4769e',
  0.79,
  1.14,
  1.46,
]
const midnight = [
  '#040e25',
  '#0f2e68',
  '#605d92',
  '#475581',
  '#22517f',
  '#192c54',
  '#8395d7',
  '#927dad',
  '#96b3fa',
  '#40497b',
  1,
  0.65,
  0.72,
]
const rainDay = [
  '#496480',
  '#8ca6b8',
  '#d0d7dc',
  '#b7c8db',
  '#508292',
  '#364e69',
  '#b8cee3',
  '#b9b6c3',
  '#d4e2fa',
  '#a6bbcc',
]
const rainNight = [
  '#0a122a',
  '#222a52',
  '#6e658d',
  '#52567a',
  '#2a4473',
  '#1c2b50',
  '#708acf',
  '#9c789a',
  '#8ba9de',
  '#4e5c83',
]
const keys = [
  [0, midnight],
  [4.18, night],
  [5.03, blue],
  [5.86, dawn],
  [7.3, morning],
  [11.95, noon],
  [15.5, day],
  [17.83, sunset],
  [18.65, blue],
  [20.25, night],
  [23.55, midnight],
  [24, midnight],
]
for (const pal of new Set([...keys.map((k) => k[1]), rainDay, rainNight]))
  for (let k = 0; k < 10; k++) pal[k] = new T.Color(pal[k])
const overcast = new T.Color(),
  direction = V(),
  lastShadow = V()
let lastTime = -1
const smooth = T.MathUtils.smoothstep
export function atmosphere(s, camera, renderer) {
  const hr = s.minute / 60
  const hi = keys.findIndex((key) => key[0] > hr)
  const [start, a] = keys[hi - 1],
    [end, b] = keys[hi]
  const u = smooth(hr, start, end)
  const night = (s.night = mix(a[10], b[10], u))
  const cover = s.cloud
  s.lamps = clamp(smooth(night, 0.14, 0.94) + 0.44 * cover, 0, 1)
  s.gold = (1 - Math.abs(night * 2 - 1)) * (1 - cover)
  uniforms.time.value = s.t
  uniforms.cover.value = cover
  uniforms.rainfall.value = s.rain
  uniforms.flash.value = s.flash
  uniforms.night.value = night
  sky.position.copy(camera.position)
  const colors = [
    uniforms.high.value,
    uniforms.low.value,
    uniforms.haze.value,
    uniforms.wash.value,
    uniforms.sea.value,
    uniforms.deep.value,
    ambient.color,
    ambient.groundColor,
    sun.color,
    scene.fog.color,
  ]
  colors.forEach((col, i) => {
    overcast.copy(rainDay[i]).lerp(rainNight[i], smooth(night, 0.08, 1))
    col.copy(a[i]).lerp(b[i], u).lerp(overcast, cover)
  })
  const sunrise = 1 - smooth(Math.abs(hr - 6), 0.05, 1.85)
  scene.fog.density = 0.0176 + 0.009 * sunrise + cover * 0.022 + s.rain * 0.009
  scene.fog.color.lerp(uniforms.haze.value, 0.28 * sunrise)
  ambient.intensity = mix(a[11], b[11], u) * (1 + 0.23 * cover) + s.flash * 0.64
  // A curved path across the southern sky and a cool, opposite fill after dusk.
  const phase = ((hr - 5.4) / 13.2) * pi
  const elevation = Math.sin(phase) * 1.14
  const bearing = phase - 0.5 * pi
  const moonPhase = ((hr + (hr < 12 ? 24 : 0) - 18.4) * pi) / 11.4
  uniforms.moon.value.set(0.86 * cos(moonPhase), Math.sin(moonPhase) * 0.7, -0.98).normalize()
  const solar = (uniforms.solar.value = smooth(elevation, -0.055, 0.105) * (1 - 0.98 * cover))
  direction
    .set(-sin(bearing), Math.max(0.085, Math.tan(Math.max(0, elevation))), 0.83 * cos(bearing) - 0.367)
    .normalize()
  uniforms.sun.value.copy(direction)
  const moonlight = 1 - smooth(elevation, -0.125, 0)
  sun.intensity = mix(a[12], b[12], u) * solar + 0.81 * moonlight * (1 - cover * 0.7)
  if (moonlight > 0) {
    direction.lerp(uniforms.moon.value, moonlight)
    direction.y = Math.max(0.12, direction.y)
    direction.normalize()
    sun.color.lerp(nightColor, moonlight)
  }
  sun.position.copy(direction).multiplyScalar(100)
  sun.position.z += 4
  sun.target.position.z = 4
  lighting(s.lamps)
  if (
    lastTime < 0 ||
    lastShadow.distanceToSquared(direction) > (s.low ? 0.000085 : 0.000006) ||
    Math.abs(s.minute - lastTime) > 3 ||
    (s.photo && lastTime !== s.minute)
  ) {
    lastShadow.copy(direction)
    lastTime = s.minute
    renderer.shadowMap.needsUpdate = true
  }
}
const nightColor = new T.Color('#a9c3ff')
