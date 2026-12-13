import { surfaceGLSL } from './rain.js'
import * as T from 'three'
import { scene, V, clamp, smallDevice, mobile } from './kit.js'
import { sun } from './sky.js'

// All light transport and glow stay in linear space until the last pass.
// A depth texture lets the camera see occluded corners and foreground edges
// without drawing the whole town again for a normal buffer.
const vertexShader = `
varying vec2 coord;
void main(){
 coord = position.xy * .5 + .5;
 gl_Position = vec4(position.xy,0.,1.);
}`
const common = `
varying vec2 coord;
uniform vec2 pixel, lens;
uniform vec3 toSun, sunTint;
uniform float night, gold;
uniform sampler2D image, depthMap;
uniform vec2 planes;
float viewZ(vec2 uv){
 float z=texture2D(depthMap,uv).x;
 return (planes.x*planes.y)/(planes.y-z*(planes.y-planes.x));
}
vec3 ray(vec2 uv){return vec3((uv*2.-1.)*lens,-1.);}
vec3 positionAt(vec2 uv){return ray(uv)*viewZ(uv);}
float jitter(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
`
const contact = `
vec3 tangentAt(vec3 p,vec2 stepUV){
 vec3 dp=positionAt(coord+stepUV)-p,dm=p-positionAt(coord-stepUV);
 return abs(dp.z)<abs(dm.z)?dp:dm;
}
void main(){
 vec3 p=positionAt(coord);
 float z=-p.z;
 float occ=0.;
 if(z<38.){
   vec3 n=normalize(cross(tangentAt(p,vec2(pixel.x,0.)),tangentAt(p,vec2(0.,pixel.y))));
   float turn=jitter(gl_FragCoord.xy)*6.28318;
   vec2 r=vec2(cos(turn),sin(turn));
   float reach=clamp(0.74/(lens.y*z*2.),pixel.y*4.,.088);
   for(int i=0;i<14;i++){
     float f=(float(i)+.6)/14.;
     vec2 delta=r*(f*f*reach+pixel.y*1.6)*vec2(lens.y/lens.x,1.);
     vec3 dir=positionAt(clamp(coord+delta,.0,1.))-p;
     float len=length(dir);
     occ+=max(0.,dot(n,dir)/max(.0001,len)-.095)*smoothstep(.004,.025,len)*(1.-smoothstep(.14,.82,len));
     r=mat2(-.73737,.67549,-.67549,-.73737)*r;
   }
 }
 float ao=clamp(1.-occ*.155*(1.-smoothstep(17.,38.,z)),.41,1.);
 gl_FragColor=vec4(ao,z,0.,1.);
}
`
const scatterLight = `
#include <packing>
uniform sampler2D lightDepth;
uniform highp sampler2DShadow canopy;
uniform mat4 lightFromEye;
void main(){
 vec3 dir=normalize(ray(coord));
 float phase=max(dot(dir,toSun),0.);
 float len=min(39.,viewZ(coord)/-dir.z);
 float light=0.;
 if(phase>.12&&night<.98){
   vec3 ds=mat3(lightFromEye)*dir*(len/24.);
   vec3 q=lightFromEye[3].xyz+ds*jitter(gl_FragCoord.xy);
   for(int i=0;i<24;i++){
     float z=unpackRGBAToDepth(texture2D(lightDepth,q.xy));
     float tr=step(q.z-.00045,z)*step(max(abs(q.x-.5),abs(q.y-.5)),.5);
     tr*=texture(canopy,q-vec3(0.,0.,.00041));
     light+=tr*(1.-smoothstep(.5,1.,float(i)/24.));
     q+=ds;
   }
   light*=len/24.*(.0015+.009*pow(phase,8.)+.026*pow(phase,44.))*smoothstep(.12,.48,phase);
 }
 gl_FragColor=vec4(light,0.,0.,1.);
}
`
const bright = `
void main(){
 vec3 col=vec3(0.);
 float threshold=mix(.77,.29,night);
 for(int i=0;i<4;i++){
   vec2 off=vec2(i%2,i/2)*2.-1.;
   vec3 rgb=texture2D(image,coord+off*pixel).rgb;
   float b=max(max(rgb.r,rgb.g),rgb.b);
   col+=rgb*smoothstep(threshold,threshold+.49,b);
 }
 gl_FragColor=vec4(col*.25,1.);
}
`
const blur = `
uniform sampler2D src;
uniform vec2 stride;
void main(){
 vec3 avg=texture2D(src,coord).rgb*.2;
 for(int j=0;j<4;j++){
  vec2 d=vec2(j%2,j/2)*2.-1.;
  avg+=texture2D(src,coord+stride*d*.84).rgb*.141;
  avg+=texture2D(src,coord+stride*vec2(d.x+d.y,d.x-d.y)).rgb*.059;
 }
 gl_FragColor=vec4(avg,1.);
}
`
const grade = `
uniform sampler2D softLight, bigLight, ambientMap, scatterMap;
void main(){
 vec3 rgb=texture2D(image,coord).rgb;
 float depth=viewZ(coord);
 vec3 r=normalize(ray(coord));
 // Depth-aware upsampling keeps contact shadows on the correct side of a silhouette.
 float occ=.001,weight=.001;
 for(int i=0;i<9;i++){
   vec2 off=vec2(i%3,i/3)-1.;
   vec2 aoz=texture2D(ambientMap,coord+off*pixel*2.).rg;
   float w=1./((1.+.58*dot(off,off))*(1.+abs(depth-aoz.g)*20./max(1.,depth*.43)));
   occ+=aoz.r*w;weight+=w;
 }
 rgb*=mix(vec3(.13,.17,.27),vec3(1.),occ/weight);
 vec3 glow=texture2D(softLight,coord).rgb*.25+texture2D(bigLight,coord).rgb*.75;
 rgb+=glow*(.083+.22*night+.055*gold);
 float shaft=0.;
 for(int j=0;j<4;j++){
   vec2 off=vec2(j%2,j/2)*2.-1.;
   shaft+=texture2D(scatterMap,coord+pixel*off*2.).r;
 }
 rgb+=sunTint*shaft*.25*(.63+gold*.59);
 // Cool distance shadows and a warm shoulder, preserving whites on the shop sign.
 float lum=dot(rgb,vec3(.2126,.7152,.0722));
 rgb=mix(vec3(lum),rgb,1.08);
 rgb*=mix(vec3(.911,.956,1.075),vec3(1.058,1.025,.975),smoothstep(.0,.62,lum));
 rgb*=1.+.092*gold+.1*night;
 rgb=max(vec3(0.),rgb-.005)+vec3(.003,.004,.009);
 const float knee=.732;
 vec3 over=max(vec3(.0),rgb-knee);
 rgb=min(rgb,vec3(knee))+(1.-knee)*(1.-exp(-over/(1.-knee)));
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
}
`
export function lightingPipeline(renderer, camera, crowns) {
  const floatOK = renderer.extensions.has('EXT_color_buffer_float')
  const quadGeo = new T.BufferGeometry()
  quadGeo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const screen = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quad = new T.Mesh(quadGeo, null)
  quad.frustumCulled = false
  const rt = (extra = {}) =>
    new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false, ...extra })
  const picture = rt({
    samples: Math.min(renderer.capabilities.maxSamples, smallDevice ? 2 : 4),
    depthBuffer: true,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const shade = rt({ minFilter: T.NearestFilter, magFilter: T.NearestFilter })
  const beam = rt(),
    halo = rt(),
    soft = rt(),
    wide = rt(),
    broad = rt()
  const uniforms = { canopy: crowns.canopy }
  for (let [key, value] of Object.entries({
    pixel: new T.Vector2(),
    lens: new T.Vector2(),
    planes: new T.Vector2(camera.near, camera.far),
    night: 0,
    gold: 0,
    image: picture.texture,
    depthMap: picture.depthTexture,
    lightDepth: null,
    lightFromEye: new T.Matrix4(),
    toSun: V(),
    sunTint: new T.Color(),
    src: null,
    stride: new T.Vector2(),
    softLight: soft.texture,
    bigLight: broad.texture,
    ambientMap: shade.texture,
    scatterMap: beam.texture,
  }))
    uniforms[key] = { value }
  const [contactPass, lightPass, brightPass, blurPass, gradePass] = [
    contact,
    scatterLight,
    bright,
    blur,
    grade,
  ].map(
    (shader) =>
      new T.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader: common + shader,
        depthTest: false,
        depthWrite: false,
      }),
  )
  function pass(shader, output) {
    quad.material = shader
    renderer.setRenderTarget(output)
    renderer.render(quad, screen)
  }
  function diffuse(from, to, dist) {
    uniforms.src.value = from.texture
    uniforms.stride.value.set(dist / from.width, dist / from.height)
    pass(blurPass, to)
  }
  let active = false
  const size = new T.Vector2()
  return {
    resize(low) {
      active = !low && floatOK
      renderer.getDrawingBufferSize(size)
      const w = active ? size.x : 1,
        h = active ? size.y : 1
      const scale = (t, k) => t.setSize(Math.ceil(w / k), Math.ceil(h / k))
      scale(picture, 1)
      scale(shade, 2)
      scale(beam, 4)
      scale(halo, 4)
      scale(soft, 4)
      scale(wide, 8)
      scale(broad, 12)
      uniforms.pixel.value.set(1 / w, 1 / h)
    },
    render(s) {
      if (!active) {
        renderer.render(scene, camera)
        return
      }
      renderer.setRenderTarget(picture)
      renderer.render(scene, camera)
      const u = uniforms
      u.lens.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5])
      u.lightDepth.value = sun.shadow.map?.texture || null
      u.lightFromEye.value.multiplyMatrices(sun.shadow.matrix, camera.matrixWorld)
      u.toSun.value
        .subVectors(sun.position, sun.target.position)
        .transformDirection(camera.matrixWorldInverse)
      u.sunTint.value.copy(sun.color).multiplyScalar(1 - s.cloud * 0.97)
      u.night.value = s.lamps
      u.gold.value = s.gold
      pass(contactPass, shade)
      pass(lightPass, beam)
      pass(brightPass, halo)
      diffuse(halo, soft, 1.23)
      diffuse(soft, wide, 2.33)
      diffuse(wide, broad, 2.17)
      pass(gradePass, null)
    },
  }
}

// Static lights are baked into four height slices. Each lamp illuminates nearby
// walls, branches and the ground without one fragment-light loop per lantern.
export function bakeLamplight(points, trees, railX, { canopy, movingShade, breeze }, rain) {
  const side = 384,
    texels = new Uint8Array(side * side * 4)
  const lights = points.map((p) => [p.x, p.y, p.z, 0.34, 4.15])
  for (let x = -13; x <= -5; x += 2) lights.push([x, 2.77, 6.91, 0.32, 5.84])
  for (let z of [-28, -2, 34]) lights.push([9, 2.92, z, 0.74, 7])
  for (const t of trees) if (t.pink) lights.push([t.x, 3.7 * t.size, t.z, 0.41, 5.95 * t.size])
  for (let [x, y, z, power, width] of lights) {
    const cx = (x + 48) * 4,
      cy = (z + 44) * 4,
      r = width * 4
    for (let j = Math.max(0, Math.floor(cy - r)); j < Math.min(side, cy + r); j++)
      for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(side, cx + r); i++) {
        const r2 = ((i - cx) ** 2 + (j - cy) ** 2) / 16
        for (let k = 0; k < 4; k++) {
          const d = (r2 + (k * 2.3 - y) ** 2) / (width * width)
          if (d >= 1) continue
          const idx = (j * side + i) * 4 + k
          texels[idx] = clamp(texels[idx] + (255 * power * (1 - d) ** 3) / (1 + d * 5), 0, 255)
        }
      }
  }
  const map = new T.DataTexture(texels, side, side)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  const lampMix = { value: 0 },
    tram = { value: new T.Vector2(railX, 0) },
    sunSlope = { value: new T.Vector2() }
  const lanternMap = { value: map }
  // Only animated skins enter this small moving map. Static buildings keep
  // their existing cached sun shadow when the people or cats move.
  const follow = new T.OrthographicCamera(-16, 16, 16, -16, 0.1, 76)
  follow.layers.set(2)
  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  depth.compareFunction = T.LessEqualCompare
  depth.minFilter = depth.magFilter = T.LinearFilter
  const actors = new T.WebGLRenderTarget(1, 1, { format: T.RedFormat, depthTexture: depth })
  const skinDepth = new T.MeshDepthMaterial({ side: T.DoubleSide, colorWrite: false })
  const shadowFromWorld = { value: new T.Matrix4() },
    actorsDepth = { value: depth }
  const center = V()
  function updateActors(s, renderer) {
    if (s.low) {
      actors.setSize(1, 1)
      renderer.initRenderTarget(actors)
      return
    }
    const side = mobile ? 512 : 1024
    actors.setSize(side, side)
    center.set(s.x, 0, s.z)
    follow.position.subVectors(sun.position, sun.target.position).multiplyScalar(0.37).add(center)
    follow.lookAt(center)
    follow.updateMatrixWorld()
    shadowFromWorld.value.multiplyMatrices(follow.projectionMatrix, follow.matrixWorldInverse)
    const target = renderer.getRenderTarget(),
      dirty = renderer.shadowMap.needsUpdate
    const material = scene.overrideMaterial
    renderer.shadowMap.needsUpdate = false
    scene.overrideMaterial = skinDepth
    renderer.setRenderTarget(actors)
    renderer.render(scene, follow)
    renderer.setRenderTarget(target)
    scene.overrideMaterial = material
    renderer.shadowMap.needsUpdate = dirty
  }
  const materials = new Set()
  scene.traverse((o) => {
    if (o.material?.isMeshLambertMaterial) materials.add(o.material)
  })
  for (const mat of materials) {
    const init = mat.onBeforeCompile,
      key = mat.customProgramCacheKey()
    mat.customProgramCacheKey = () => key + (mat.userData.pavement ? '-wet' : '-lantern')
    mat.onBeforeCompile = (source, renderer) => {
      init.call(mat, source, renderer)
      if (mat.userData.pavement) Object.assign(source.uniforms, rain.uniforms)
      Object.assign(source.uniforms, {
        lanternMap,
        lampMix,
        tram,
        sunSlope,
        canopy,
        movingShade,
        breeze,
        shadowFromWorld,
        actorsDepth,
      })
      source.vertexShader =
        'varying vec3 lampWorld;\n' +
        source.vertexShader.replace(
          '#include <worldpos_vertex>',
          `
   #include <worldpos_vertex>
   #ifdef USE_INSTANCING
     lampWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
   #else
     lampWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif
   `,
        )
      source.fragmentShader =
        `
    varying vec3 lampWorld;
    uniform sampler2D lanternMap;
    uniform highp sampler2DShadow canopy;
    uniform bool movingShade;
    uniform mat4 shadowFromWorld;
    uniform highp sampler2DShadow actorsDepth;
    uniform float breeze;
    uniform vec2 tram,sunSlope;
    uniform float lampMix;
    ${mat.userData.pavement ? surfaceGLSL : ''}
   ` +
        source.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
   ${mat.userData.tuft || mat.userData.canopy ? 'if(lampWorld.y<3.27 && abs(lampWorld.x+9.)<4.88 && abs(lampWorld.z-3.41)<3.57) discard;' : ''}
   float sunThrough=1.;
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
     if(movingShade && receiveShadow){
       vec3 shadow=vDirectionalShadowCoord[0].xyz;
       if(max(abs(shadow.x-.5),abs(shadow.y-.5))<.499){
         vec2 branch=lampWorld.xz+sunSlope*max(0.,5.1-lampWorld.y);
         float gust=sin(dot(branch,vec2(.65,.5))-breeze*1.9)+.44*sin(10.7+branch.y*.84-breeze*3.04);
         shadow.xy+=vec2(.00065,-.00032)*gust;
         shadow.z-=.00032;
         float passing=texture(canopy,shadow)*.4;
         passing+=.2*texture(canopy,shadow+vec3(-.0004,.00026,0.));
         passing+=.2*texture(canopy,shadow+vec3(.00042,.00028,0.));
         passing+=.2*texture(canopy,shadow+vec3(.0,-.00047,0.));
         sunThrough=mix(.062,1.,passing);
         outgoingLight-=reflectedLight.directDiffuse*(1.-sunThrough)*vec3(.98,1.,1.);
       }
     }
   #endif
   #ifndef USE_SKINNING
    if(movingShade && lampWorld.y<1.){
      vec3 a=(shadowFromWorld*vec4(lampWorld,1.)).xyz*.5+.5;
      float fade=1.-smoothstep(.41,.495,max(abs(a.x-.5),abs(a.y-.5)));
      if(fade>0.){
       float shade=fade*(1.-texture(actorsDepth,a-vec3(0.,0.,.00056)));
       outgoingLight-=reflectedLight.directDiffuse*sunThrough*shade*.93;
       sunThrough*=1.-shade;
       outgoingLight*=1.-shade*.105;
      }
    }
   #endif
   vec2 fromTrain=lampWorld.xz-tram;
   if(lampWorld.y<.195 && abs(fromTrain.x)<8.){
     // Project the moving carriage onto the pavement analytically, keeping
     // the high-resolution shadow atlas cached while a train is moving.
     vec2 margin=vec2(1.31,10.26);
     vec2 a=(-margin-fromTrain)/sunSlope;
     vec2 b=( margin-fromTrain)/sunSlope;
     vec2 start=min(a,b),finish=max(a,b);
     float cover=min(min(finish.x,finish.y),3.15-lampWorld.y)-max(max(start.x,start.y),.18-lampWorld.y);
     outgoingLight-=reflectedLight.directDiffuse*sunThrough*.94*smoothstep(-.09,.085,cover);
     float along=abs(fromTrain.y)-10.42;
     float lampOffset=(abs(fromTrain.x)-.946)/(.42+.21*max(0.,along));
     float beam=exp(-lampOffset*lampOffset)*smoothstep(.06,1.34,along)*(1.-smoothstep(1.,7.,along));
     outgoingLight+=beam*lampMix*(diffuseColor.rgb+.15)*vec3(.79,.48,.21);
   }
   // A broad wash from the rows of fluorescent fixtures inside Haru Mart.
   vec2 interior=abs(lampWorld.xz-vec2(-9.,3.4));
   float shop=(1.-smoothstep(4.56,4.83,interior.x))*(1.-smoothstep(3.25,3.63,interior.y));
   if(shop>0. && lampWorld.y<3.21){
     float bounce=.43-.11*lampMix;
     outgoingLight+=shop*diffuseColor.rgb*vec3(1.,.956,.864)*bounce*max(0.,1.-outgoingLight.g);
   }
   if(lampMix>0.){
     vec4 radiance=texture2D(lanternMap,(lampWorld.xz+vec2(48.,44.))/96.);
     vec4 weight=max(vec4(0.),1.-abs(lampWorld.y/2.3-vec4(0.,1.,2.,3.)));
     float bounce=dot(radiance,weight)*lampMix;
     float litSurface=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
     outgoingLight+=bounce*(diffuseColor.rgb+.028)*vec3(1.,.458,.237)*(1.-smoothstep(.31,.98,litSurface))*(1.-.74*shop);
   }
   ${mat.userData.pavement ? 'outgoingLight=roadLight(outgoingLight,lampWorld);' : ''}
   #include <opaque_fragment>
   `,
        )
    }
  }
  return (s, renderer) => {
    updateActors(s, renderer)
    lampMix.value = s.lamps * 1.16
    tram.value.y = s.rail.z
    const light = sun.position
    sunSlope.value
      .set(light.x || 0.001, light.z - sun.target.position.z || 0.001)
      .multiplyScalar(1 / light.y)
  }
}
