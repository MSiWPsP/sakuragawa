import * as T from 'three'

// Locations in the railway's fixed frame. The same shoreline drives the rocks,
// the turquoise shelf under the surface and the foam at the waterline.
export const islands = [
  [-51, -461, 13, 9, 3.9],
  [-63, -564, 17, 10, 4.8],
  [-39, -669, 9.7, 6, 2.9],
  [-61, -742, 13.4, 8.3, 4.2],
  [-34, -802, 14.8, 11, 6.4],
  [-45, -916, 9.4, 5.6, 2.8],
]
export const lighthouse = islands[4]
export function coastRadius(a, x) {
  return 1 + 0.095 * Math.cos(3 * a + x) + 0.085 * Math.sin(5 * a - x) + 0.045 * Math.sin(9 * a + 2 * x)
}
export function shoals() {
  const width = 384,
    height = 1536
  const data = new Uint8Array(width * height).fill(255)
  for (const [x, z, w, h] of islands) {
    const cx = (x + 140) * 2,
      cy = (-z - 300) * 2
    for (let i = cx - 92; i <= cx + 92; i++)
      for (let j = cy - 78; j <= cy + 78; j++) {
        const dx = (i + 0.5 - cx) / (2 * w),
          dz = (cy - j - 0.5) / (2 * h)
        const edge = (Math.hypot(dx, dz) - coastRadius(Math.atan2(dz, dx), x)) * Math.sqrt(w * h)
        const k = i + j * width
        data[k] = Math.min(data[k], Math.max(0, (edge + 2) * 10))
      }
  }
  const map = new T.DataTexture(data, width, height, T.RedFormat)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}
