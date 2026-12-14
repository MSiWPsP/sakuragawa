import * as T from 'three'
import { effects, pi } from './kit.js'
import { tunnel } from './express.js'

// The cabin glass remains attached to the coach. Procedural beads slide down
// the pane in small groups and stretch into trails as the train accelerates.
export function glazing(car) {
  const uniforms = {
    clock: { value: 0 },
    wetness: { value: 0 },
    darkness: { value: 0 },
    velocity: { value: 0 },
    direction: { value: 1 },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
    vertexShader: `varying vec2 p;
   void main(){
     p=uv;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
    uniform float clock,wetness,darkness,velocity,direction;
    varying vec2 p;
    float hash(vec2 q){return fract(sin(dot(q,vec2(35.2,47.81)))*18275.4);}
    float bead(vec2 uv,float zoom){
     uv*=zoom;
     float i=floor(uv.x),r=hash(vec2(i,zoom));
     float t=clock*(.25+.41*r);
     uv.y+=t+.18*sin(t*3.2+i);
     vec2 cell=floor(uv),q=fract(uv)-.5;
     float n=hash(cell);
     q.x+=(n-.5)*.49+.033*sin(uv.y*7.+i);
     q.y-=(r-.5)*.65;
     vec2 v=q*vec2(1.,.69);
     float radius=.034+n*.099;
     float d=length(v);
     float wet=(1.-smoothstep(radius*.73,radius,d))*(.22+.6*smoothstep(-.02,.055,q.y));
     wet+=.16*(1.-smoothstep(.003,.031,abs(q.x)))*smoothstep(.07,.14,q.y);
     return wet*step(.52,n);
    }
    void main(){
      float fade=0.;
      if(wetness>.005){
        vec2 uv=vec2(p.x*6.8+direction*p.y*velocity*.21,p.y);
        fade=(bead(uv,7.)+.64*bead(uv*1.15+.37,16.))*wetness*.72;
      }
      vec2 r=vec2(p.x*5.+p.y*.065,p.y);
      float fixture=smoothstep(.71,.74,r.y)*(1.-smoothstep(.76,.78,r.y))*smoothstep(.06,.09,fract(r.x))*(1.-smoothstep(.78,.82,fract(r.x)));
      float cord=1.-smoothstep(.009,.017,abs(fract(r.x)-.53));
      float loop=1.-smoothstep(.006,.016,abs(length(vec2((fract(r.x)-.53)*1.74,r.y-.52))-.068));
      float bar=cord*smoothstep(.58,.59,r.y)+loop;
      float glow=exp(-abs(r.y-.75)*15.);
      float reflection=darkness*(.046+.067*bar+.14*fixture+.057*glow);
      gl_FragColor=vec4(mix(vec3(.77,.94,1.),vec3(1.,.86,.59),darkness*fixture),min(.71,fade+reflection));
      #include <colorspace_fragment>
    }`,
  })
  const glass = new T.PlaneGeometry(9.72, 1.039)
  for (const side of [-1, 1]) {
    const window = new T.Mesh(glass, mat)
    window.rotation.y = pi / 2
    window.position.set(5.73 + side * 1.251, 1.904, 0)
    car.add(window)
  }
  effects.push((s) => {
    if (s.mode !== 'ride') return
    const e = s.express,
      shade = e?.line === 3 ? tunnel(e.d) : 0
    uniforms.clock.value = s.t
    uniforms.wetness.value = s.rain
    uniforms.darkness.value = Math.max(0.76 * s.night, shade)
    uniforms.velocity.value = e ? e.velocity / 12 : 0.3
    uniforms.direction.value = s.rail.dir
  })
}
