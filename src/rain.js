import { shop } from './aoba-walk.js'
import { fieldRest } from './inaho-rest.js'
import * as T from 'three'
import { scene, mobile } from './kit.js'
import { mirrorView, reflectionsEnabled } from './sky.js'
import { asphalt, stone } from './street.js'
import { roofTexture, roofGLSL, roofEdges } from './shelter.js'
import { terminalVenues } from './terminal-venues.js'
import { stationZ } from './express.js'

// Wet pavement uses a separate virtual camera at street level. The river
// mirror is lower and cannot give a correct contact point for a pedestrian.
export const surfaceGLSL =
  roofGLSL +
  `
uniform float wet, drizzle, seconds, mirrorWeight;
uniform sampler2D pavementView;
uniform mat4 streetVP;
uniform vec3 skyTint;
float rainHash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973)); q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float field(vec2 p){
  vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(rainHash(a),rainHash(a+vec2(1,0)),f.x),mix(rainHash(a+vec2(0,1)),rainHash(a+1.),f.x),f.y);
}
// Staggered cells create short trains of concentric ripples in world metres.
vec3 rings(vec2 p){
  vec2 id=floor(p);
  float h=rainHash(id),age=fract(seconds*1.42+h);
  vec2 q=fract(p)-.5+.33*(vec2(rainHash(id+8.),rainHash(id-5.))-.5);
  float d=length(q), r=d-age*.35;
  float aa=clamp(fwidth(d),.009,.047);
  float a=1.-smoothstep(aa*.47,aa*1.44,abs(r));
  a+=.45*(1.-smoothstep(.0,aa,abs(r+.082)));
  a*=smoothstep(.0,.085,age)*(1.-age)*(1.-smoothstep(.30,.36,d));
  return vec3(q/(.0002+d)*a,a);
}
vec3 roadLight(vec3 base,vec3 world){
  vec2 p=world.xz;
  if(wet<=.001 || shelter(p)>.25) return base;
  float d=length(world-cameraPosition);
  float grain=field(p*43.)-.5;
  float f=field(p*vec2(.84,1.39))*.52+.25*field(p*3.1)+.16*field(p*7.8)+.07*field(p*22.);
  float pool=smoothstep(.56,.63,f+.096*(wet-.67));
  float rough=mix(1.,.13,pool);
  vec3 splash=vec3(0.);
  if(drizzle>.005 && d<17.){
    splash=(rings(p*1.27)+.72*rings(p*1.71+37.1))*smoothstep(.0,.52,drizzle)*(1.-smoothstep(7.,17.,d));
  }
  vec4 ref=streetVP*vec4(p.x,.006,p.y,1.);
  vec2 uv=.5+.5*ref.xy/max(.001,ref.w);
  float fresnel=1.-clamp((cameraPosition.y-world.y)/d,0.,1.);
  float wobble=(field(vec2(6.,35.)*p)-.5)*.05+grain*.089;
  vec2 perturb=vec2(grain*.012,wobble)*rough+.018*splash.xy;
  uv+=perturb;
  vec3 refl=skyTint*(.48+.52*fresnel);
  if(mirrorWeight>.0){
    float edge=1.-smoothstep(.456,.51,max(abs(uv.x-.5),abs(uv.y-.5)));
    vec2 delta=vec2(.002,.013)*rough;
    vec3 image=texture2D(pavementView,clamp(uv,.001,.999)).rgb*.48;
    image+=texture2D(pavementView,clamp(uv-delta,.001,.999)).rgb*.26;
    image+=texture2D(pavementView,clamp(uv+delta,.001,.999)).rgb*.26;
    refl=mix(refl,image,mirrorWeight*edge);
  }
  float gloss=clamp(.065+.27*fresnel+.51*pool+.14*grain+.073*splash.z,.026,.87);
  vec3 col=mix(base*vec3(.34,.39,.49),refl*(.94+fresnel*.16),gloss);
  col+=vec3(.43,.56,.64)*(.033+.12*pool)*splash.z;
  return mix(base,col,wet);
}`

// Camera-relative volume, but each falling trajectory stays anchored to the
// world. The same height atlas masks rain in covered passages and interiors.
const dropVertex =
  roofGLSL +
  `
attribute vec4 seed;
uniform float seconds,drizzle,wind,trainZ;
uniform bool held;
uniform vec3 parasols[15];
uniform int parasolCount;
uniform int terminalRoofCount;
uniform vec4 terminalRoofs[6];
varying vec2 shape;
varying float opacity;
void main(){
  float size=seed.w;
  float span=size<.31?14.:42.;
  float height=size<.31?9.:15.;
  float v=8.5+3.*seed.z;
  float elapsed=mod(seconds*v+seed.z*127.,height);
  float y=height-1.15-elapsed;
  vec2 p=seed.xy*span+vec2(wind,.064)*elapsed;
  p=cameraPosition.xz+mod(p-cameraPosition.xz+.5*span,span)-.5*span;
  bool river=(p.x>-31.&&p.x< -23.)||p.y< -41.;
  float floorY=river?-1.1:.0;
  float h=abs(p.y)<50.?shelter(p):(abs(p.x-9.6)<2.22&&abs(abs(p.y+2.)-1080.)<10.6?3.77:0.);
  if(abs(p.x-5.73)<1.46&&abs(p.y-trainZ)<10.58) h=max(h,3.41);
  for(int i=0;i<6;i++){
    if(i>=terminalRoofCount) break;
    vec4 r=terminalRoofs[i];
    if(all(lessThan(abs(p-r.xy),r.zw))) h=max(h,2.96);
  }
  vec3 pos=vec3(p.x,y,p.y);
  float r=length(p-cameraPosition.xz);
  float d=length(pos-cameraPosition);
  vec3 dir=vec3(-wind,1.,-.064);
  float lengthScale=(.067+.13*seed.z)*(.66+.73*drizzle);
  opacity=(.25+.65*size)*(.52+.165*drizzle)*(1.-smoothstep(.36*span,.5*span,r));
  opacity*=smoothstep(.32,.94,d)*(1.-smoothstep(.5,18.,d)*.67);
  if(y<max(floorY,h-.001) || (held && r<.77 && y<cameraPosition.y+.55)) opacity=0.;
  if(y<2.1 && opacity>0.) {
    for(int i=0;i<15;i++) {
      if(i>=parasolCount) break;
      vec2 delta=p-parasols[i].xy;
      if(y<parasols[i].z && dot(delta,delta)<.335){opacity=0.;break;}
    }
  }
  if(river && y<0. && h>0.)opacity=0.;
  vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
  pos+=dir*uv.y*lengthScale+right*position.x*(.0045+.0022*d);
  shape=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
const dripVertex = `
attribute vec4 seed;
uniform float seconds,drizzle;
varying vec2 shape;
varying float opacity;
void main(){
  float t=fract(seconds*.98+seed.w);
  vec3 p=seed.xyz;
  p.y*=1.-t*t;
  float d=distance(p,cameraPosition);
  opacity=(.26+.48*drizzle)*(1.-smoothstep(3.,17.,d))*smoothstep(.3,1.,d);
  p.y+=uv.y*(.028+.17*t);
  p+=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x)*position.x*(.009+.002*d);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  shape=uv;
}`
const dropFragment = `
varying vec2 shape;
varying float opacity;
uniform float lightness;
void main(){
 float a=opacity*(1.-abs(shape.x*2.-1.))*(1.-shape.y*.91);
 gl_FragColor=vec4(vec3(.76,.91,1.)*lightness,a);
 #include <colorspace_fragment>
}`
function streaks(vertexShader, instances, uniforms) {
  const geo = new T.InstancedBufferGeometry()
  const tile = new T.PlaneGeometry()
  geo.index = tile.index
  geo.setAttribute('position', tile.attributes.position)
  geo.setAttribute('uv', tile.attributes.uv)
  geo.setAttribute('seed', new T.InstancedBufferAttribute(new Float32Array(instances), 4))
  const mat = new T.ShaderMaterial({
    vertexShader,
    fragmentShader: dropFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.layers.set(3)
  mesh.renderOrder = 5
  mesh.frustumCulled = false
  scene.add(mesh)
  return mesh
}
export function rainfall(camera) {
  camera.layers.enable(3)
  const mirror = new T.PerspectiveCamera(),
    target = new T.WebGLRenderTarget(1, 1)
  const uniforms = {
    seconds: { value: 0 },
    wet: { value: 0 },
    drizzle: { value: 0 },
    wind: { value: 0 },
    trainZ: { value: 0 },
    held: { value: false },
    parasols: { value: Array.from({ length: 15 }, () => new T.Vector3()) },
    parasolCount: { value: 0 },
    terminalRoofCount: { value: 0 },
    terminalRoofs: { value: Array.from({ length: 6 }, () => new T.Vector4()) },
    lightness: { value: 0 },
    roofHeight: { value: roofTexture() },
    skyTint: { value: new T.Color() },
    pavementView: { value: target.texture },
    streetVP: { value: new T.Matrix4() },
    mirrorWeight: { value: 0 },
  }
  let random = 7061
  const rnd = () => ((random = Math.imul(random, 1664525) + 1013904223) >>> 0) / 4294967296
  const max = 24600
  const drops = streaks(dropVertex, Array.from({ length: max * 4 }, rnd), uniforms)
  const border = []
  for (const { x, z, w, d, h } of roofEdges()) {
    for (const side of [-1, 1]) {
      for (let i = -w; i < w; i += 0.14 + rnd() * 0.42)
        border.push(x + i, h, z + side * (d + 0.026), rnd())
      for (let i = -d; i < d; i += 0.14 + rnd() * 0.42)
        border.push(x + side * (w + 0.026), h, z + i, rnd())
    }
  }
  const drips = streaks(dripVertex, border, uniforms)
  const street = [asphalt, stone]
  let lastRoofLine = -1
  return {
    uniforms,
    update(renderer, s) {
      const u = uniforms
      u.seconds.value = s.t
      u.wind.value = s.wind
      u.trainZ.value = s.rail.z
      u.held.value = s.shade
      const roofLine = s.express ? 0 : s.region
      if (roofLine !== lastRoofLine) {
        const rooms = (terminalVenues[roofLine] || []).filter((v) => v.d && v.w)
        if (!roofLine) rooms.push({ x: shop.x+.07, z:shop.z, w:6.58, d:5.46 })
        if (roofLine === 4) rooms.push(fieldRest)
        u.terminalRoofCount.value = Math.min(rooms.length, 6)
        rooms
          .slice(0, 6)
          .forEach((v, i) =>
            u.terminalRoofs.value[i].set(
              v.x,
              (roofLine ? stationZ(roofLine) : 0) + v.z,
              (v.door === 'north' || v.door === 'south' ? v.w : v.d) / 2,
              (v.door === 'north' || v.door === 'south' ? v.d : v.w) / 2,
            ),
          )
        lastRoofLine = roofLine
      }
      let count = 0
      for (const f of s.life.locals)
        if (!f.resting && f.canopy > 0.7 && f.body.visible && count < u.parasols.value.length)
          u.parasols.value[count++].set(f.x, f.z, f.y + 1.95)
      u.parasolCount.value = count
      u.drizzle.value = s.rain
      u.lightness.value = 0.89 - 0.4 * s.night
      u.wet.value = s.wet
      u.skyTint.value.copy(scene.fog.color)
      drops.visible = s.rain > 0.008
      drips.visible = s.rain > 0.06
      drops.geometry.instanceCount = Math.floor(max * s.rain * (s.low ? 0.52 : 1))
      drips.geometry.instanceCount = border.length / 4
      s.roadMirror = !s.express && !s.region && s.wet > 0.013 && s.pitch < 0.67 && reflectionsEnabled(s)
      u.mirrorWeight.value = s.roadMirror ? 1 : 0
      if (s.roadMirror) {
        // Keep the extra mirror within the phone's adaptive pixel budget.
        const cap = s.low ? 464 : mobile ? 640 : 864
        const w = mobile ? Math.min(cap, Math.ceil(renderer.domElement.width * 0.72)) : cap
        target.setSize(w, Math.max(240, Math.min(mobile ? 688 : 944, Math.round(w / camera.aspect))))
        mirrorView(renderer, camera, s, mirror, target, u.streetVP.value, 0.006, street)
      }
    },
  }
}
