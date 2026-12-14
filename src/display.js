// Budget the whole drawing buffer so large phones and tablets stay bounded too.
export function pixelRatio(width, height, dpr, mobile, low, scale = 1) {
  const pixels = mobile ? (low ? 1120000 : 1450000) : low ? 1000000 : 3400000
  const cap = mobile ? (low ? 1.8 : 2) : low ? 1.18 : 1.75
  const maximum = Math.min(dpr, cap, Math.sqrt(pixels / (width * height)))
  return mobile ? Math.min(maximum, Math.max(1, maximum * scale)) : maximum
}

// Sample rendered frames, not every RAF callback. Recover more slowly than we
// back off so a brief stall or a single easy view doesn't keep resizing the GPU.
export function mobileResolution() {
  const steps = [0.66, 0.75, 0.85, 1]
  let level = 2
  let elapsed = 0,
    frames = 0,
    stable = 0
  function reset() {
    elapsed = frames = stable = 0
  }
  function sample(ms) {
    elapsed += Math.min(100, ms)
    frames++
    if (elapsed < 1500) return false
    const average = elapsed / frames
    elapsed = frames = 0
    stable = average < 18 ? stable + 1 : 0
    if (average > 21 && level > 0) level--
    else if (stable >= 3 && level < steps.length - 1) level++
    else return false
    reset()
    return true
  }
  return {
    reset,
    sample,
    get scale() {
      return steps[level]
    },
  }
}

// Use the buffer's aspect ratio so a portrait screen gets extra vertical detail
// without growing the reflection into a second full-size mobile viewport.
export function reflectionBuffer(width, height, capture = false) {
  const ratio = Math.sqrt((capture ? 308160 : 181440) / (width * height))
  const edge = Math.min(ratio, 832 / Math.max(width, height), 1)
  return [Math.max(1, Math.floor(width * edge)), Math.max(1, Math.floor(height * edge))]
}
