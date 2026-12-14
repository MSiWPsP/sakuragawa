// Fixed railway coordinates; sampled by both the riverbank mesh and the water shader.
// Keep the meander inside the existing S05 bridge footprint.
export const riverCenter = (x) => 576 + 8 * Math.sin(x * 0.031) + 5 * Math.sin(x * 0.067 + 1)
export const riverWidth = (x) => 30 + 5 * Math.cos(x * 0.041) + 3 * Math.sin(x * 0.078)
export const bankDistance = (x, z) => Math.abs(z - riverCenter(x)) - riverWidth(x)
