import * as T from 'three'
import { shoals } from './bay.js'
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
    if (d > 600) {
      const u = t * 2 - 1
      p.setXY(i, x * (78 + (w / 2 - 78) * x ** 6), u * (49 + (d / 2 - 49) * u ** 6))
      continue
    }
    p.setXY(i, x * (61 + (w / 2 - 61) * x ** 8), d * (t * 0.21 + 0.79 * t ** 3 - 0.5))
  }
  return g
}

export function surface(uniforms) {
  return new T.ShaderMaterial({
    uniforms: {
      ...uniforms,
      ripple: { value: ripples() },
      shelf: { value: shoals() },
      eddies: { value: eddies },
      shadowTex: { value: null },
      fromWorld: { value: new T.Matrix4() },
    },
    vertexShader: `
   uniform float time,rainfall,bay,river;
   uniform mat4 coastFrame;
   varying vec2 chart;
   varying float swell;
   varying vec3 pos;
   varying vec2 slope;
   void main(){
    pos=(modelMatrix*vec4(position,1.)).xyz;
    slope=vec2(0.);
    float offshore=pos.z< -1024.?max(.01,-40.5-pos.x):-41.-pos.z;
    chart=(coastFrame*vec4(pos,1.)).xz;
    swell=0.;
    if(bay>.001){
      // The ocean stays in railway coordinates as the carriage turns.
      vec3 phase=vec3(dot(chart,vec2(.43,.16))-time*1.65,
                      dot(chart,vec2(-.19,.39))-time*1.35,
                      dot(chart,vec2(.86,-.31))-time*2.28);
      vec3 amp=vec3(.144,.108,.043)*bay*(1.+.57*rainfall);
      float depth=clamp((-40.5-chart.x)*.24,0.,1.);
      amp*=mix(1.,depth,smoothstep(1005.,1044.,-chart.y));
      swell=dot(amp,sin(phase));
      pos.y+=swell;
      vec3 c=amp*cos(phase);
      vec2 gradient=-vec2(dot(c,vec3(.43,-.19,.86)),dot(c,vec3(.16,.39,-.31)));
      slope=gradient*mat2(coastFrame[0].xz,coastFrame[2].xz);
    }else if(river<.001 && offshore>0.){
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
  uniform sampler2D ripple,eddies,reflected,shadowTex,shelf;
  uniform float bay,river;
  varying vec2 chart;
  varying float swell;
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
   vec2 p=mix(pos.xz,chart,max(bay,step(.001,river)));
   vec3 eye=normalize(cameraPosition-pos);
   float d=length(cameraPosition-pos);
   float off=p.y< -1024.?max(.01,-40.5-p.x):p.y>300.?12.:-41.-p.y;
   if(bay>.001)off=mix(65.,max(.01,-40.5-p.x),smoothstep(1010.,1050.,-p.y));
   float canal=(1.-smoothstep(0.,2.5,off))*(1.-smoothstep(4.05,4.65,abs(p.x+27.)));
   float bank=max(0.,4.-abs(p.x+27.));
   vec3 rock=texture2D(eddies,(p+vec2(31.,41.))/vec2(8.,102.)).rgb*canal;
   float shadow=mix(1.,shade(pos),max(canal,bay)*solar);
   float t=time*(1.+.4*rainfall);
   vec2 flow=mix(vec2(.07,-.43),vec2(.012,.29),canal);
   vec2 q=p+t*flow;
   // Advect the small ripples across swells to break up regular bands of glitter.
   if(bay>.001){
     vec2 warp=texture2D(ripple,p*.009+vec2(t*.0011,-t*.0019)).ag-.5;
     q+=bay*(warp*2.76+vec2(.48,-.32)*swell);
   }
   vec4 a=texture2D(ripple,q*mix(vec2(.078,.151),vec2(.164,.12),canal));
   vec2 current=p+flow*t*.74;
   current=mix(current,mat2(.82,.572,-.572,.82)*current,bay);
   vec4 b=texture2D(ripple,current*vec2(.33,.57)+a.rg*.055+vec2(-.021*t,.008*t));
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
     vec4 ref=reflectedVP*vec4(pos,1.);
     vec2 uv=ref.xy/ref.w*.5+.5;
     vec3 screenNormal=mat3(viewMatrix)*vec3(tilt.x,0.,tilt.y);
     vec2 offset=vec2(screenNormal.x*.155,(dot(tilt,eye.xz)+.07*b.r-.035)*.34);
     offset*=mix(1.,.39,smoothstep(9.,47.,d))*mix(1.,.74,bay);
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
   // Reef shelves, a travelling lace of surf, and sun glints broken up by waves.
   if(bay>.001){
     float contour=texture2D(shelf,vec2((p.x+140.)/192.,(-p.y-300.)/768.)).r*25.5-2.;
     float coast=min(contour,off);
     float brine=clamp(1.-smoothstep(-.5,13.,coast+2.3*(a.a-.5)),0.,1.);
     float clouds=texture2D(ripple,p*.008+vec2(.002*t,0.)).a;
     float band=clamp(.4+.36*clouds+.6*swell+.15*a.r-.38*tilt.x,0.,1.);
     float dusk=4.*night*(1.-night);
     vec3 ocean=mix(vec3(.012,.10,.192),vec3(.019,.357,.465),band);
     ocean=mix(ocean,vec3(.082,.052,.19)+vec3(.07,.098,.154)*band,dusk*.66);
     vec3 lagoon=mix(ocean,vec3(.078,.568,.529)*wash,brine*.87);
     lagoon=mix(lagoon,deep*.34,night*night);
     lagoon*=1.-.29*cover;
     // At a glancing angle the far bay inherits colour from the sky;
     // the near shelf keeps its green water instead of a uniform blue overlay.
     float fresnel=.13+.56*grazing;
     vec3 surf=mix(lagoon,reflection*vec3(.78,.91,1.),fresnel*(.65+.35*reflectionWeight));
     float nearDetail=1.-smoothstep(28.,154.,d);
     surf*=.93+nearDetail*(.13*(a.a-.44)+.11*(b.g-.42));
     surf=mix(surf,light*vec3(.68,.80,.94),smoothstep(105.,273.,d)*grazing*.24);
     vec3 key=normalize(mix(sun,moon,smoothstep(.58,.93,night)));
     vec3 tint=mix(vec3(1.,.92,.71),vec3(1.,.55,.26),dusk);
     tint=mix(tint,vec3(.52,.75,1.),night*night);
     float alignment=max(0.,dot(normalize(eye+key),norm));
     float reach=clamp(dot(normalize(-eye.xz),normalize(key.xz)),0.,1.);
     float path=pow(reach,19.)*smoothstep(.06,.4,eye.y+.16);
     float broken=smoothstep(.51,.77,.37*a.a+.34*b.a+.22*c.a+.12*clouds+.81*tilt.x);
     float sheen=pow(alignment,67.)*.25+pow(alignment,480.)*3.1;
     sheen*=.45+.92*b.a;
     surf+=tint*(sheen + path*(.034+.95*broken)*(.15+.85*dusk)+.18*glitter)*
       (1.-cover)*(.98-.72*night*night);
     float roll=sin(coast*2.7-2.4*t+4.*a.r);
     float lacy=smoothstep(.45,.85,.38*b.a+.36*c.a+.35*a.a+.21*roll+.22*swell);
     float shoreBand=coast+.47*(a.r-.5);
     float pulse=.48+.52*sin(t*1.57+p.y*.37+.7*b.r);
     float lip=(1.-smoothstep(.11,.48,abs(shoreBand-.55-.78*pulse)))*lacy;
     float spray=(1.-smoothstep(.1,3.2,coast))*(.20+.49*lacy)+.32*lip;
     spray+=brine*lacy*.27 + .32*smoothstep(.15,.275,swell)*smoothstep(.51,.76,foamField);
     surf=mix(surf,vec3(.89,.99,1.)*wash,clamp(spray,0.,.9));
     surf*=.73+.27*shadow;
     col=mix(col,surf,bay);
   }
   if(river>.001){
     // River flows across the valley, unlike the directional coastal swell.
     // Match the geometry's channel in route-landform.js.
     float center=576.+8.*sin(.031*p.x)+5.*sin(.067*p.x+1.);
     float width=30.+5.*cos(.041*p.x)+3.*sin(.078*p.x);
     float signedBank=abs(p.y-center)-width;
     float margin=-signedBank;
     float shoal=1.-smoothstep(1.,13.,margin+3.5*(a.a-.5));
     vec2 currentUV=vec2(p.x*.042-t*.044,(p.y-center)*.22);
     currentUV+=vec2(.043,.19)*(a.rg-.5)+vec2(.02,.11)*sin(p.x*.12+p.y*.034);
     vec4 stream=texture2D(ripple,currentUV);
     float nearRiver=1.-smoothstep(29.,123.,d);
     float channel=smoothstep(3.,27.,margin);
     vec3 base=mix(vec3(.18,.269,.179),vec3(.033,.166,.153),channel);
     base=mix(base,deep*.61,night*night)*(.7+.3*solar+.16*cover);
     base*=.96+.18*(stream.a-.39)*nearRiver;
     vec3 reflectedSky=mix(light*vec3(.77,.89,.87),reflection,reflectionWeight*.9);
     float rippleFresnel=clamp(.12+.52*grazing+.10*(stream.r-.5)*nearRiver,0.,.8);
     vec3 streamColor=mix(base,reflectedSky,rippleFresnel);
     float seams=smoothstep(.64,.88,stream.a)*smoothstep(.29,.66,b.a)*nearRiver;
     streamColor+=vec3(.12,.23,.18)*seams*(.19+.67*shoal)*(1.-night*.77);
     float seam=smoothstep(.30,.76,stream.g)*exp(-1.28*abs(signedBank+1.1));
     streamColor+=wash*vec3(.15,.22,.17)*seam*(.5+.5*solar);
     streamColor+=vec3(.51,.46,.29)*pow(spec,106.)*solar*(.34+.43*stream.r);
     col=mix(col,streamColor,river);
   }
   col+=drops*vec3(.13,.19,.22)+flash*.11;
   col=mix(col,mix(haze,mix(high,haze,.61),bay*.55),max(smoothstep(72.,268.,d)*.68,cover*smoothstep(9.,61.,d)));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`,
  })
}
