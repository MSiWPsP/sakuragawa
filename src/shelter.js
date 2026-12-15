import * as T from 'three'
import { shopRoof, shop } from './aoba-walk.js'
import { fieldRest, fieldRoof } from './inaho-rest.js'

// The same footprint determines a dry patch on the road, shelter for an
// actor and the lower end of a falling drop. Moving cars are checked separately.
const roofs = []
export function roofAt(x, z, w, d, h, kind = '屋檐') {
  roofs.push({ x, z, w: w / 2, d: d / 2, h, kind })
}
roofAt(-8.995, 3.62, 10.02, 7.68, 4.24, '屋檐')
roofAt(-9, 7.53, 10.05, 1.32, 3.09, '屋檐')
for (const z of [-28, -2, 34]) roofAt(9.37, z, 3.85, 11.26, 3.75, '站台')
roofAt(35, -8.11, 11.65, 9.2, 4.34, '屋檐')
// Cats can shelter under a low bench, which doesn't cover a standing player.
roofAt(-21.87, 8.17, 1.38, 1.02, 1.04, '猫屋')
export function covered(x, z) {
  for (const roof of roofs)
    if (roof.h > 2 && Math.abs(roof.x - x) < roof.w && Math.abs(roof.z - z) < roof.d) return roof.kind
  return ''
}
export function updateShelter(s) {
  s.shelter =
    s.mode === 'ride'
      ? '电车'
      : s.region
        ? s.terminalVenue?.name ||
          (s.region === 4 && fieldRoof(s.x, s.z - 1078) ? fieldRest.name : '') ||
          (Math.abs(s.x - 9.6) < 2.1 && Math.abs(s.z - (s.region === 3 ? -1082 : 1078)) < 10
            ? '站台'
            : '')
        : s.inside
          ? '便利店'
          : s.room?.name || (shopRoof(s.x,s.z) ? shop.name : covered(s.x, s.z))
  s.shade = s.parasol && !s.shelter && !s.photo
}
export function roofTexture() {
  const n = 1024,
    data = new Uint8Array(n * n)
  for (const r of roofs) {
    const i = Math.max(0, Math.round((48 + r.x - r.w) * 10)),
      endX = Math.min(n, Math.round((48 + r.x + r.w) * 10))
    const j = Math.max(0, Math.round((46 + r.z - r.d) * 10)),
      endZ = Math.min(n, Math.round((46 + r.z + r.d) * 10))
    for (let z = j; z < endZ; z++)
      for (let x = i; x < endX; x++) data[z * n + x] = Math.max(data[z * n + x], Math.ceil(r.h * 16))
  }
  const map = new T.DataTexture(data, n, n, T.RedFormat)
  map.needsUpdate = true
  return map
}
export const roofGLSL = `
uniform sampler2D roofHeight;
float shelter(vec2 p) {return texture2D(roofHeight,(p+vec2(48.,46.))/102.4).r*15.9375;}
`
export const roofEdges = () => roofs.filter((r) => r.h > 2)
