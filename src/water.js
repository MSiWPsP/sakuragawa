import * as T from 'three'
import { sin, cos, TAU, smallDevice, clamp } from './kit.js'

// Bake a repeating ripple field, light caustics and foam breakup into four
// channels. Two currents can then cross without evaluating fractal noise per pixel.
function ripples() {
  const n = 256,
    data = new Uint8ClampedArray(n * n * 4)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = (x * TAU) / n,
        b = (y * TAU) / n
      const u = a + 0.11 * sin(b * 3 + a) + 0.06 * cos(a * 6 - b * 4)
      const v = b + 0.12 * cos(a * 3 - b) + 0.052 * sin(a * 5 + b * 8)
      const f = sin(4 * u + 5 * v) + 0.62 * cos(7 * u - 11 * v) + 0.39 * sin(u * 17 + v * 9)
      const g = cos(2 * u - 7 * v) + 0.68 * sin(13 * u + 11 * v) + 0.45 * cos(19 * v - 5 * u)
      const k = (y * n + x) * 4
      data[k] = 127 + 62 * f
      data[k + 1] = 127 + 62 * g
      data[k + 2] =
        255 *
        Math.pow(1 - Math.abs(sin(3 * u + 2 * v + cos(v * 6 - u)) * 0.48 + cos(u * 4 - v * 5) * 0.52), 6)
      data[k + 3] =
        128 +
        42 * sin(5 * u + 2 * v) +
        35 * cos(v * 6 - 3 * u) +
        28 * sin(u * 10 - v * 13) +
        26 * cos(u * 22 + v * 17)
    }
  const map = new T.DataTexture(new Uint8Array(data.buffer), n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}

// Current flowing north. Bake the contact line and trailing eddies once at
// the same coordinates as the stones in the canal.
const width = 192,
  height = 2048
const eddies = new T.DataTexture(new Uint8Array(width * height * 4), width, height)
eddies.magFilter = eddies.minFilter = T.LinearFilter
export function riverStone(x, z) {
  const data = eddies.image.data
  const x0 = ((x + 31) * width) / 8,
    z0 = ((z + 41) * height) / 102
  for (let j = Math.floor(z0) - 60; j < z0 + 23; j++)
    for (let i = Math.floor(x0) - 38; i < x0 + 38; i++) {
      if (i < 0 || j < 0 || i >= width || j >= height) continue
      const dx = ((i + 0.5 - x0) * 8) / width,
        dz = ((j + 0.5 - z0) * 102) / height
      const r = Math.hypot(dx, dz)
      const k = (j * width + i) * 4
      data[k] = Math.max(data[k], 255 * clamp(1 - Math.abs(r - 0.485) * 3.5, 0, 1))
      data[k + 1] = Math.max(
        data[k + 1],
        255 *
          clamp(1 - Math.abs(Math.abs(dx) + dz * 0.23 - 0.45) * 3.4, 0, 1) *
          clamp((0.1 - dz) * 4, 0, 1) *
          clamp(1 + dz / 2.6, 0, 1),
      )
      data[k + 2] = Math.max(data[k + 2], 255 * clamp(1 - r * 0.76, 0, 1))
    }
  eddies.needsUpdate = true
}

// Concentrate vertices along the quay and around the lighthouse.
export function waterGrid(w, d) {
  if (w < 10) return new T.PlaneGeometry(w, d)
  const g = new T.PlaneGeometry(w, d, smallDevice ? 154 : 264, smallDevice ? 86 : 144)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = (p.getX(i) * 2) / w,
      t = p.getY(i) / d + 0.5
    p.setXY(i, x * (61 + (w / 2 - 61) * x ** 8), d * (t * 0.21 + 0.79 * t ** 3 - 0.5))
  }
  return g
}

export function surface(uniforms) {
  return new T.ShaderMaterial({
    uniforms: {
      ...uniforms,
      ripple: { value: ripples() },
      eddies: { value: eddies },
      shadowTex: { value: null },
      fromWorld: { value: new T.Matrix4() },
    },
    vertexShader: `
   uniform float time,rainfall;
   varying vec3 pos;
   varying vec2 slope;
   void main(){
    pos=(modelMatrix*vec4(position,1.)).xyz;
    slope=vec2(0.);
    float offshore=pos.z< -1024.?max(.01,-40.5-pos.x):-41.-pos.z;
    if(offshore>0.){
      float amp=smoothstep(0.,2.4,offshore)*(1.-smoothstep(43.,90.,offshore))*(1.+.55*rainfall);
      vec3 w=vec3(dot(pos.xz,vec2(.28,1.31))-1.76*time,
                  dot(pos.xz,vec2(-.54,2.24))-2.13*time,
                  dot(pos.xz,vec2(.7,.76))-1.21*time);
      vec3 a=vec3(.074,.037,.051)*amp;
      pos.y+=dot(sin(w),a);
      vec3 c=cos(w)*a;
      slope=-vec2(dot(c,vec3(.28,-.54,.7)),dot(c,vec3(1.31,2.24,.76)));
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
   }`,
    fragmentShader: `
  #include <packing>
  uniform float time,night,cover,rainfall,solar,flash,reflectionWeight;
  uniform sampler2D ripple,eddies,reflected,shadowTex;
  uniform mat4 reflectedVP,fromWorld;
  uniform vec3 sea,deep,haze,high,sun,moon,wash;
  varying vec3 pos;
  varying vec2 slope;
  float hash(vec2 p){vec3 r=fract(p.xyx*vec3(.1031,.103,.0973));r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);}
  float shade(vec3 p){
    vec3 q=(fromWorld*vec4(p,1.)).xyz;
    if(max(abs(q.x-.5),abs(q.y-.5))>.499)return 1.;
    float s=0.;
    for(int i=0;i<4;i++){
     vec2 uv=q.xy+.00064*(vec2(float(i%2),float(i/2))-.5);
     s+=.25*step(q.z-.00038,unpackRGBAToDepth(texture2D(shadowTex,uv)));
    }
    return s;
  }
  void main(){
   vec2 p=pos.xz;
   vec3 eye=normalize(cameraPosition-pos);
   float d=length(cameraPosition-pos);
   float off=p.y< -1024.?max(.01,-40.5-p.x):p.y>300.?12.:-41.-p.y;
   float canal=(1.-smoothstep(0.,2.5,off))*(1.-smoothstep(4.05,4.65,abs(p.x+27.)));
   float bank=max(0.,4.-abs(p.x+27.));
   vec3 rock=texture2D(eddies,(p+vec2(31.,41.))/vec2(8.,102.)).rgb*canal;
   float shadow=mix(1.,shade(pos),canal*solar);
   float t=time*(1.+.4*rainfall);
   vec2 flow=mix(vec2(.07,-.43),vec2(.012,.29),canal);
   vec2 q=p+t*flow;
   vec4 a=texture2D(ripple,q*mix(vec2(.078,.151),vec2(.164,.12),canal));
   vec4 b=texture2D(ripple,(p+flow*t*.74)*vec2(.33,.57)+a.rg*.055+vec2(-.021*t,.008*t));
   vec4 c=texture2D(ripple,(p+flow*t*1.06)*vec2(.84,1.23)+.065*b.gr);
   vec2 fine=(a.rg-.5)*.62+(b.gr-.5)*.37+(c.rg-.5)*.21;
   float drops=0.;
   if(rainfall>.008 && d<24.){
     for(int j=0;j<2;j++){
      vec2 cell=p*(1.66+float(j)*.58)+float(j)*19.;
      vec2 index=floor(cell),delta=fract(cell)-.5+.32*(vec2(hash(index),hash(3.+index))-.5);
      float age=fract(time*1.74+hash(index));
      float wave=length(delta)-age*.34;
      float ring=(1.-smoothstep(.007,.041,abs(wave)))*(1.-age)*smoothstep(0.,.085,age);
      drops+=ring;
      fine+=delta*sign(wave)*ring*rainfall;
     }
     drops*=rainfall*(1.-smoothstep(9.,24.,d));
   }
   vec2 tilt=slope*.69+fine*mix(vec2(.34,.53),vec2(.135,.19),canal)*(1.+.62*rainfall+rock.g);
   vec3 norm=normalize(vec3(tilt.x,1.,tilt.y));
   float grazing=pow(1.-clamp(dot(eye,norm),0.,1.),3.);
   vec2 bed=p+.18*eye.xz+.55*tilt;
   float depth=texture2D(ripple,bed*.056).a;
   float shallows=1.-smoothstep(.8,16.,off+5.*(depth-.5));
   vec3 blue=mix(deep*.86,sea,1.-smoothstep(6.,38.,off));
   blue=mix(blue,sea*vec3(.57,1.19,1.14),.73*shallows);
   vec3 jade=mix(sea*vec3(.44,.84,.69),sea*vec3(.93,1.36,1.04),depth);
   jade*=.61+.39*smoothstep(.1,1.75,bank);
   float crossing=min(abs(p.y+16.51),min(abs(p.y-11.),abs(p.y-35.)));
   jade*=mix(.54,1.,smoothstep(1.,2.9,crossing))*(.65+.35*shadow);
   vec3 col=mix(blue,jade,canal)*(1.-rock.b*.8);
   col*=.87+.26*a.a+.17*b.g-.12*tilt.y;
   float caustic=texture2D(ripple,bed*.37+.04*a.rg+t*.014).b*texture2D(ripple,bed*.23-.052*b.gr-t*.009).b;
   col+=vec3(.23,.48,.29)*solar*shadow*max(shallows,canal)*caustic*(1.-smoothstep(6.,16.,d));
   // The fallback samples sky colours and shaded banks when the planar pass is disabled.
   vec3 light=mix(high,haze,.58+.23*grazing);
   float canopy=smoothstep(.16,.84,sin(1.1*p.y+2.*a.r)+b.a)*smoothstep(.2,1.95,bank)*(1.-smoothstep(2.6,3.9,bank));
   vec3 riverSky=mix(deep*.53,light,smoothstep(.6,3.6,bank+.49*a.r));
   riverSky=mix(riverSky,vec3(.84,.39,.56)*wash,canopy*.75);
   vec3 fallback=mix(light*vec3(.68,.78,.86),riverSky,canal);
   vec3 reflection=fallback;
   if(reflectionWeight>.001){
     vec4 ref=reflectedVP*vec4(p.x,pos.y,p.y,1.);
     vec2 uv=ref.xy/ref.w*.5+.5;
     vec3 screenNormal=mat3(viewMatrix)*vec3(tilt.x,0.,tilt.y);
     vec2 offset=vec2(screenNormal.x*.155,(dot(tilt,eye.xz)+.07*b.r-.035)*.34);
     offset*=mix(1.,.39,smoothstep(9.,47.,d));
     float valid=1.-smoothstep(.46,.51,max(abs(uv.x-.5),abs(uv.y-.5)));
     reflection=mix(fallback,texture2D(reflected,clamp(uv+offset,.002,.998)).rgb,valid*reflectionWeight);
   }
   float opacity=mix(.14+.39*grazing,.21+.55*grazing+.10*(1.-eye.y),canal);
   col=mix(col,reflection*vec3(.9,.98,1.),opacity*mix(.57,1.,reflectionWeight));
   // Broken crests and whitewater at the sea wall, reef and river stones.
   float foamField=b.a*.7+c.a*.3;
   float reef=length(p-vec2(24.,-58.))+.6*(a.r-.5);
   float beach=min(off,abs(reef-6.2)+.45);
   float breaker=.62+.33*sin(t*1.61+p.x*.81)+.6*a.a;
   float froth=1.-smoothstep(.1,breaker+.42,beach);
   float foam=max(froth*(1.-canal),rock.r*.63+rock.g*.55);
   foam+=canal*(1.-smoothstep(.0,.24,bank))*.28*a.r;
   foam+=smoothstep(.079,.148,pos.y+1.1)*.39;
   float white=smoothstep(.76,1.06,foamField+foam*.66)*smoothstep(.04,.31,foam);
   float lace=pow(max(0.,1.-abs(beach-breaker+.31*(c.a-.5))*5.),2.)*(1.-canal);
   col=mix(col,wash*vec3(.81,.98,1.),clamp(white*.8+lace*.38+foam*.13,0.,.9)*(.5+.5*shadow));
   float glitter=smoothstep(.23,.39,fine.y+.19*tilt.y)*smoothstep(.44,.72,b.a);
   vec3 source=mix(sun,moon,night*night);
   float spec=max(0.,dot(normalize(source+eye),norm));
   float path=.27*pow(spec,72.)+2.85*pow(spec,735.);
   col+=mix(vec3(1.,.8,.51),vec3(.52,.69,.92),night*night)*path*(1.-cover)*shadow;
   col+=wash*(glitter*.72+.08*smoothstep(.23,.34,fine.x))*(1.-cover)*(.33+.67*shadow);
   col+=drops*vec3(.13,.19,.22)+flash*.11;
   col=mix(col,haze,max(smoothstep(73.,237.,d)*.59,cover*smoothstep(9.,61.,d)));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`,
  })
}
