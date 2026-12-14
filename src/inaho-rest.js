// Station-local footprint for the same roof used by walking, shade and rain.
export const fieldRest = { x: -33.6, z: 27, w: 3.65, d: 3.32, name: '田边候亭', door: 'south' }
export function fieldRoof(x, z) {
  return Math.abs(x - fieldRest.x) < fieldRest.w / 2 && Math.abs(z - fieldRest.z) < fieldRest.d / 2
}
export function fieldRestFits(x, z) {
  const a = Math.abs(x - fieldRest.x),
    b = z - fieldRest.z
  if (a < 1.05 && b > -0.18 && b < 0.38) return false // Seat
  return Math.abs(a - 1.42) > 0.31 || Math.abs(Math.abs(b) - 1.24) > 0.31
}
