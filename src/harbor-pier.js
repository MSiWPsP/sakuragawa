// Local coordinates measured from Shichiri Station. The old landing stays at its
// original cove, but the shore approach, deck and rails now agree with walking.
export const pier = { z: -29.4, start: -34.7, landing: -36.75, end: -43.35, half: 1.16, y: -0.575 }
export const beachHeight = (x) => Math.max(-0.99, (x + 21) * 0.056)
export function pierHeight(x, z) {
  if (x < pier.end || x > pier.start || Math.abs(z - pier.z) >= pier.half) return null
  const t = Math.min(1, (pier.start - x) / (pier.start - pier.landing))
  const beach = beachHeight(pier.start)
  return beach + t * (pier.y - beach)
}
export function pierFits(x, z) {
  const a = Math.abs(z - pier.z)
  if (x < -38) return x >= pier.end + 0.31 && a < pier.half - 0.22
  return !(x < pier.landing && a >= pier.half - 0.22 && a <= pier.half + 0.2)
}
export const pierView = [-41.4, pier.z]
