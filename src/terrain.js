import * as T from 'three'
import { scene, TAU, sin, cos, mix, rnd, smallDevice } from './kit.js'

// Reuse the original mountain's place in the seeded scenery stream so changing
// the terrain resolution won't move the town's houses, trees, boats or rocks.
const rows = 41,
  cols = 144
export const terrainSeed = () => Float32Array.from({ length: rows * cols }, () => rnd(-1, 1))

// Heights and snow channels are constructed in world space. Nothing follows the camera.
export function highlands(uniforms, seed) {
  const smooth = T.MathUtils.smoothstep
  const sample = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y)
    const a = ((i % cols) + cols) % cols,
      b = (a + 1) % cols
    const c = (((j % rows) + rows) % rows) * cols,
      d = (c + cols) % seed.length
    const f = smooth(x - i, 0, 1)
    return mix(mix(seed[c + a], seed[c + b], f), mix(seed[d + a], seed[d + b], f), smooth(y - j, 0, 1))
  }
  const surface = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: `
   attribute vec3 relief;
   varying vec3 land,n,features,world;
   varying vec2 radial;
   void main(){
     n=mat3(modelMatrix)*normal;
     land=position;
     world=(modelMatrix*vec4(position,1.)).xyz;
     radial=(mat3(modelMatrix)*vec3(position.x-26.,0.,position.z+222.)).xz;
     features=relief;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
    uniform vec3 haze,high,sun,moon,wash;
    uniform float time,night,cover,solar,flash;
    varying vec3 land,n,features,world;
    varying vec2 radial;
    uniform float bay;
    float hash(vec2 p){
     vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p){
     vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
     return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);
    }
    void main(){
      vec3 N=normalize(n);
      vec3 light=normalize(mix(sun,moon,1.-smoothstep(.03,.81,solar)));
      float lit=dot(N,light);
      float d=distance(world,cameraPosition);
      float warmth=4.*night*(1.-night);
      float daylight=1.-smoothstep(.50,1.,night);
      vec3 tint=mix(vec3(.34,.46,.76),vec3(1.),daylight);
      float grain=noise(land.xz*2.9)+.5*noise(land.xz*7.2)-.75;
      float y=land.y;
      float band=features.z;
      vec3 col;
      if(band<.5){
        float groove=features.y;
        float aspect=dot(normalize(radial),normalize(light.xz));
        float sunlit=smoothstep(-.18,.62,lit-.27*groove+.48*aspect-.26);
        // Raking light and sky fill preserve snow channels when looking into the sun.
        float bounce=smoothstep(-.77,.17,N.z*.36-N.x*.57-.46*groove);
        sunlit=mix(sunlit,max(sunlit,.56*bounce),bay*daylight);
        float ice=smoothstep(-4.1,1.8,features.x+grain*4.2);
        vec3 rock=mix(vec3(.060,.087,.20),vec3(.225,.284,.48),sunlit);
        rock*=.85+.25*lit+.19*grain-.19*groove;
        vec3 shade=mix(vec3(.32,.485,.79),vec3(.245,.214,.52),warmth);
        vec3 snow=mix(shade,vec3(.99,.94,.9),sunlit)*(.89+.13*lit-.09*groove+.052*grain);
        col=mix(rock,snow,ice);
        col*=mix(tint,wash,.76);
        col+=warmth*sunlit*vec3(.19,.027,.023)*(.28+.72*ice);
        float fog=.085+.52*(1.-smoothstep(6.,47.,y));
        float breeze=land.x*.052+time*.014+land.z*.016;
        float mist=noise(vec2(breeze,y*.42))*.62+.38*noise(vec2(breeze*2.7,y*.97));
        float belt=exp(-pow(abs((y-23.-sin(breeze)*2.)*.21),2.));
        fog+=belt*smoothstep(.41,.79,mist)*.32;
        col=mix(col,haze*vec3(.89,.95,1.),clamp(fog,0.,.84));
        // The long apron crosses the nearer ridges. Match the tree line below the mist.
        vec3 base=mix(vec3(.052,.166,.186)*wash,mix(high,haze,.64),.52);
        col=mix(col,base,bay*(1.-smoothstep(3.,20.,y))*.86);
      }else{
        float f=features.y;
        vec3 trees=mix(vec3(.024,.105,.132),vec3(.085,.265,.232),clamp(.48+.5*lit+.16*f,0.,1.));
        float edge=smoothstep(.14,.9,features.x+.36*grain+.3*f);
        col=trees*(.75+.35*edge+.14*grain)*wash;
        vec3 air=mix(high,haze,.64);
        col=mix(col,air,band*.135+.038+.19*(1.-smoothstep(-.1,12.,y)));
        float rim=smoothstep(.2,.87,lit+.22*f);
        col+=.075*warmth*vec3(1.,.46,.23)*rim*(.48+.52*edge);
        // Pools of warm light clustered in the sheltered inlets at dusk.
        if(band<1.5 && bay>.0 && y<3. && night>.18){
          vec2 p=vec2(land.x*1.38,y*1.66+.35*noise(land.xz));
          vec2 cell=floor(p);
          float village=smoothstep(.55,.8,noise(vec2(land.x*.079,3.)));
          float windowLight=hash(cell);
          float halo=exp(-dot(fract(p)-.5,fract(p)-.5)*17.);
          float lights=village*smoothstep(.57,.83,windowLight)*halo;
          lights*=smoothstep(-.55,.21,y)*(1.-smoothstep(.75,2.93,y));
          col+=vec3(1.,.52,.19)*lights*smoothstep(.18,.77,night)*bay;
        }
      }
      col=mix(col,haze,cover*smoothstep(24.,180.,d)*.95);
      col+=vec3(.16,.18,.23)*flash;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  })
  function grid(name, nx, ny, loop, build) {
    const vertices = [],
      features = [],
      index = []
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i < nx; i++) {
        const [x, y, z, snow, channel, band] = build(i / (loop ? nx : nx - 1), j / ny)
        vertices.push(x, y, z)
        features.push(snow, channel, band)
        if (j < ny && (loop || i < nx - 1)) {
          const a = j * nx + i,
            b = j * nx + ((i + 1) % nx)
          index.push(a, a + nx, b, b, a + nx, b + nx)
        }
      }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geo.setAttribute('relief', new T.Float32BufferAttribute(features, 3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const object = new T.Mesh(geo, surface)
    object.name = name
    scene.add(object)
  }
  // Radial strips start inside the caldera. Drainage channels bend and
  // split down the flanks, retaining snow below the exposed ridgelines.
  grid('Fuji', smallDevice ? 246 : 396, smallDevice ? 68 : 100, true, (u, v) => {
    const a = TAU * u
    const t = Math.max(0, (v - 0.08) / 0.92)
    const slope = t * (0.65 + 0.35 * t)
    const rim = 9.4 + 1.15 * sin(3 * a) + 0.44 * cos(7 * a) + 0.57 * sample(u * 24, 1)
    const r = v < 0.08 ? (rim * v) / 0.08 : rim + 126 * slope
    const radius = r * (1 + 0.021 * sin(a * 5 + t * 6) + 0.034 * sin(3 * a - 0.7))
    const x = 26 + radius * sin(a),
      z = -222 + radius * cos(a) * 0.93
    const drift = u + 0.006 * sin(t * 12 + sin(a * 8)) + 0.0027 * sample(u * 19, t * 9)
    const trunk = sample(drift * 24, t * 3.7)
    const fork = sample(drift * 72 + t * 1.37, t * 6.1)
    const fine = sample(drift * 144, t * 13)
    const channel = trunk * 0.7 + fork * 0.5 + fine * 0.23
    const rough = sample(x * 0.7, z * 0.7)
    const crags = 1.02 * sin(a * 5) + 0.45 * cos(a * 12) + sample(u * 36, 10) * 0.8
    const apron = smooth(t, 0, 0.16) * (1 - smooth(t, 0.43, 1))
    const height =
      68 * Math.pow(1 - slope, 2.15) -
      2.6 +
      crags * (1 - smooth(t, 0, 0.32)) -
      channel * (0.28 + 3.75 * apron) +
      rough * (0.2 + 0.32 * apron) -
      8 * (1 - smooth(v, 0.03, 0.08))
    const snow =
      height -
      46 +
      channel * 14 +
      8 * fork +
      4 * fine +
      rough * 2.8 +
      2.3 * sin(12 * a) +
      smooth(height, 57, 64) * 10
    return [x, height, z, snow, channel, 0]
  })
  // Independent, overlapping ridges provide parallax along the whole sea wall.
  for (let k = 1; k <= 3; k++) {
    grid('Foothills ' + k, smallDevice ? 288 : 492, 12, false, (u, v) => {
      const x = (u - 0.5) * 465
      const z = -96 - k * 27 + v * 32 + 6 * sin(0.074 * x + k * 3) + sample(x * 0.033, k) * 6
      const hill = sample(x * 0.036 + k * 17, v * 1.83)
      const spur = sample(x * 0.142, k * 4 + v * 3) + 0.4 * sample(x * 0.53, 1 + v * 4)
      const tree = sample(x * 0.93, 6 + k + v * 3)
      const crest =
        6.2 + 3.8 * k + hill * 4.9 + spur * 1.9 + 3.45 * sin(x * 0.045 + k * 6) - 2.5 * cos(0.08 * x + k)
      const cove = k === 1 ? 0.66 + 0.18 * sin(0.086 * x) + 0.14 * cos(0.143 * x) : 1
      const y = -1.9 + sin(v * Math.PI) * (0.71 * crest * cove + tree * 0.37)
      return [x, y, z, tree, spur, k]
    })
  }
}
