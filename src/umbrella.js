import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { scene, V, TAU, sin, cos, mix } from './kit.js'

// A tensioned panel between each pair of ribs. The seams follow the same
// parabolic profile as the film, so the scalloped edge stays on the frame.
const points = [],
  indices = [],
  frame = [],
  trim = []
function point(sector, r, t = 0) {
  const a = ((sector + t) * TAU) / 8
  const tension = sin(t * Math.PI) * r * r
  const radius = 0.674 * r - 0.033 * tension
  return V(radius * sin(a), 1.012 - 0.29 * r * r + 0.018 * tension, radius * cos(a))
}
function tube(out, points, width, segments = 8) {
  out.push(new T.TubeGeometry(new T.CatmullRomCurve3(points), segments, width, 6))
}
for (let i = 0; i < 8; i++) {
  const rib = [],
    seam = []
  for (let j = 0; j <= 10; j++) {
    rib.push(point(i, j / 10))
    seam.push(point(i, 1, j / 10))
    for (let k = 0; k <= 10; k++) {
      const p = point(i, j / 10, k / 10)
      const a = points.length / 3
      points.push(p.x, p.y, p.z)
      if (k && j) indices.push(a - 12, a - 11, a, a - 12, a, a - 1)
    }
  }
  tube(frame, rib, 0.0033, 12)
  tube(trim, seam, 0.0068, 10)
  tube(frame, [V(0, 0.61, 0), point(i, 0.44)], 0.0036, 1)
  tube(trim, [point(i, 0.97), point(i, 1.035)], 0.009, 1)
}
tube(frame, [V(0, -0.041, 0), V(0, 1.06, 0)], 0.0056, 1)
tube(trim, [V(0, 0.966, 0), V(0, 1.08, 0)], 0.0165, 1)
tube(trim, [V(0, 0.622, 0), V(0, 0.57, 0)], 0.013, 1)
tube(
  trim,
  [V(0, 0.075, 0), V(0, -0.09, 0), V(0, -0.148, 0.024), V(0, -0.156, 0.068), V(0, -0.121, 0.095)],
  0.017,
  18,
)
const ribs = mergeGeometries(frame),
  edging = mergeGeometries(trim)
for (const part of [...frame, ...trim]) part.dispose()
const g = new T.BufferGeometry()
g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
g.setIndex(indices)
g.computeVertexNormals()
const silver = new T.MeshLambertMaterial({ color: '#627583', emissive: '#24283a' })
const weather = { rain: { value: 0 }, time: { value: 0 }, darkness: { value: 0 } }
function canopy(color, player) {
  const group = new T.Group()
  const film = new T.ShaderMaterial({
    uniforms: {
      ...weather,
      tint: { value: new T.Color(color) },
      alpha: { value: player ? 0.105 : 0.36 },
    },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `
      varying vec3 viewDir,n;
      varying vec2 p;
      void main(){
        vec4 pos=modelViewMatrix*vec4(position,1.);
        viewDir=-pos.xyz;
        n=normalMatrix*normal;
        p=position.xz;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader: `
      varying vec3 viewDir,n;
      varying vec2 p;
      uniform vec3 tint;
      uniform float alpha,rain,time,darkness;
      float rand(vec2 p){vec3 q=fract(p.xyy*.1031);q+=dot(q,q.yzx+31.37);return fract((q.x+q.y)*q.z);}
      vec2 bead(vec2 v){
        vec2 id=floor(v);
        float b=rand(id);
        float t=fract(time*(.14+b*.23)+rand(id-7.));
        vec2 q=fract(v)-.5+.41*(vec2(b,rand(id+4.))-.5);
        float size=(.041+.175*pow(b,3.))*smoothstep(0.,.06,t)*(1.-smoothstep(.85,1.,t));
        float d=length(q);
        float mask=(1.-smoothstep(size,size+.017,d))*smoothstep(.01,.17,t);
        return vec2(mask,mask*(smoothstep(.57,1.,d/(size+.001))+.81*(1.-smoothstep(.02,.08,length(q-vec2(-.35,.31)*size)))));
      }
      void main(){
        float rim=pow(1.-abs(dot(normalize(n),normalize(viewDir))),2.);
        float shine=.058*pow(max(0.,sin((p.x-.42*p.y)*39.)),13.)+.024;
        vec2 beads=vec2(0.);
        if(alpha<.20 && rain>.01) beads=(bead(p*22.)+.57*bead(p*58.+21.))*min(1.,rain*1.9);
        vec3 col=tint*(1.-.57*darkness)*(.8+shine)+.57*rim+.12*beads.y;
        col=mix(col,vec3(.06,.12,.18),clamp(beads.x-beads.y,0.,.68));
        gl_FragColor=vec4(col,clamp(alpha+shine+rim*.43+beads.x*.38+beads.y*.28,0.,.94));
        #include <colorspace_fragment>
      }`,
  })
  const sheet = new T.Mesh(g, film)
  sheet.renderOrder = player ? 14 : 3
  const edge = new T.MeshLambertMaterial({ color, emissive: new T.Color(color).multiplyScalar(0.32) })
  group.add(new T.Mesh(ribs, silver), new T.Mesh(edging, edge), sheet)
  if (player) group.traverse((o) => o.layers.set(3))
  group.visible = false
  return group
}
export function playerUmbrella() {
  const group = canopy('#badfeb', true)
  scene.add(group)
  return (s) => {
    weather.rain.value = s.rain
    weather.time.value = s.t
    weather.darkness.value = s.night
    group.visible = s.shade
    if (!s.shade) return
    const bob = s.quietMotion ? 0 : sin(s.bob) * Math.min(0.016, s.speed * 0.004)
    const x = 0.352 + bob * 0.46,
      z = -0.347
    group.position.set(
      s.x + cos(s.yaw) * x + sin(s.yaw) * z,
      s.eye - 0.294 + bob,
      s.z + cos(s.yaw) * z - sin(s.yaw) * x,
    )
    group.rotation.set(0.162 + s.wind * 0.074, s.yaw, 0.243 + bob * 0.34, 'YXZ')
    group.scale.set(1.125, 1, 1.125)
  }
}
export function residentUmbrella(body, hand, color) {
  const held = canopy(color, false)
  body.add(held)
  return (f) => {
    held.visible = f.canopy > 0.03
    if (!held.visible) return
    held.position.set(0, -0.037, 0)
    body.worldToLocal(hand.localToWorld(held.position))
    held.rotation.set(-0.156, 0, 0.212 + sin(f.phase) * 0.014, 'YXZ')
    held.scale.set(f.canopy, mix(0.47, 1, f.canopy), f.canopy)
  }
}
