import { clamp } from './kit.js'
// A small procedural soundscape. Try autoplay, then unlock on the first gesture if required.
let ctx, out, bed, rail, sea, noise, rainLeft, rainRight, roof
let nextDrop = 0,
  lastThunder = -100,
  nextCricket = 0,
  foot = 1
let nextNote = 0,
  phrase = 0,
  nextBird = 5,
  nextStep = 0,
  nextBell = 0
function tone(hz, span, vol, delay = 0, end = hz, shape = 'sine') {
  if (!ctx || !audio.enabled) return
  const osc = ctx.createOscillator(),
    env = ctx.createGain(),
    now = ctx.currentTime + delay
  osc.type = shape
  osc.frequency.setValueAtTime(hz, now)
  osc.frequency.exponentialRampToValueAtTime(end, now + span * 0.66)
  env.gain.setValueAtTime(0.00001, now)
  env.gain.exponentialRampToValueAtTime(vol, now + Math.min(0.026, span * 0.2))
  env.gain.exponentialRampToValueAtTime(0.00001, now + span)
  osc.connect(env).connect(out)
  osc.start(now)
  osc.stop(now + span + 0.02)
}
function pan(node, side) {
  if (!side || !ctx.createStereoPanner) return node.connect(out)
  const p = ctx.createStereoPanner()
  p.pan.value = side
  node.connect(p).connect(out)
}
// One-shot band-limited noise envelopes for raindrops, splashes and thunder.
function textureHit(hz, q, duration, volume, side, delay = 0, rise = 0.003) {
  const src = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    env = ctx.createGain()
  const now = ctx.currentTime + delay
  src.buffer = noise
  f.type = 'bandpass'
  f.frequency.value = hz
  f.Q.value = q
  env.gain.setValueAtTime(0.00001, now)
  env.gain.exponentialRampToValueAtTime(volume, now + rise)
  env.gain.exponentialRampToValueAtTime(0.00001, now + duration)
  src.connect(f).connect(env)
  pan(env, side)
  src.start(now, Math.random() * (3.96 - duration), duration)
}
function rustle(freq, q = 1, side = 0) {
  const src = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    gain = ctx.createGain()
  f.type = 'bandpass'
  f.frequency.value = freq
  f.Q.value = q
  src.buffer = noise
  src.loop = true
  gain.gain.value = 0
  src.connect(f).connect(gain)
  pan(gain, side)
  src.start(0, 1.1 + side)
  return gain.gain
}
function melody(hz, delay = 0, vol = 0.079) {
  tone(hz, 2.679, vol, delay)
  tone(hz * 2.008, 1.071, vol * 0.22, delay)
  tone(hz * 3.002, 0.462, vol * 0.145, delay)
}
function initialize() {
  ctx = new AudioContext()
  out = ctx.createGain()
  out.gain.value = 0
  out.connect(ctx.destination)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx.suspend().catch(() => {})
    else if (audio.enabled) ctx.resume().catch(() => {})
  })
  noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const ar = noise.getChannelData(0)
  for (let i = 0; i < ar.length; i++) ar[i] = Math.random() * 2 - 1
  bed = rustle(602, 0.66)
  rail = rustle(133, 0.89)
  sea = rustle(1607, 0.47)
  rainLeft = rustle(2890, 0.54, -0.82)
  rainRight = rustle(3720, 0.46, 0.82)
  roof = rustle(413, 0.43)
}
const notes = [
  76, 79, 81, 0, 83, 81, 79, 0, 74, 76, 79, 74, 0, 71, 0, 0, 72, 76, 79, 0, 83, 86, 88, 83, 81, 79, 0,
  76, 74, 0, 71, 0,
]
export const audio = {
  enabled: !!window.AudioContext,
  start() {
    if (!this.enabled) return
    try {
      initialize()
    } catch {
      this.enabled = false
      return
    }
    out.gain.setTargetAtTime(0.52, ctx.currentTime, 0.12)
    const unlock = () => {
      if (this.enabled && !document.hidden && ctx.state !== 'running') ctx.resume().catch(() => {})
    }
    const gestures = ['pointerdown', 'pointerup', 'keydown', 'click']
    if (ctx.state !== 'running') {
      for (const event of gestures) window.addEventListener(event, unlock, true)
      ctx.onstatechange = () => {
        if (ctx.state !== 'running') return
        for (const event of gestures) window.removeEventListener(event, unlock, true)
        ctx.onstatechange = null
      }
      unlock()
    }
  },
  toggle() {
    if (!out) return false
    if (!this.enabled) ctx.resume().catch(() => {})
    this.enabled = !this.enabled
    out.gain.setTargetAtTime(this.enabled ? 0.52 : 0, ctx.currentTime, 0.07)
    if (this.enabled) this.cue('start')
    return this.enabled
  },
  cue(what) {
    if (!this.enabled || ctx?.state !== 'running') return
    if (/^key[1-4]$/.test(what)) return melody([523, 587, 659, 784][Number(what.at(-1)) - 1])
    if (what === 'schoolBell') {
      ;[523, 659, 784, 587].forEach((hz, i) => melody(hz, 0.36 + i * 0.42, 0.102))
      return
    }
    if (what === 'spring' || what === 'stars') {
      const melody =
        what === 'spring'
          ? [659, 784, 880, 1175, 988, 880, 784, 659, 587, 784, 659, 523]
          : [494, 659, 740, 988, 880, 740, 659, 587, 494, 440, 494, 659]
      melody.forEach((hz, i) => tone(hz, 1.13, 0.115, i * 0.287))
      return
    }
    if (what === 'pick' || what === 'cash') {
      tone(what === 'cash' ? 1174 : 888, 0.094, 0.109)
      if (what === 'cash') {
        tone(1568, 0.15, 0.114, 0.118)
        textureHit(2720, 1, 0.47, 0.226, 0.14, 0.34)
      }
      return
    }
    if (what === 'bite' || what === 'sip') {
      for (let i = 0; i < 3; i++) {
        if (what === 'sip') tone(304 + i * 29, 0.158, 0.085, 0.44 + i * 0.16, 160)
        else textureHit(2580 - i * 270, 1.1, 0.165, 0.27, 0, 0.42 + i * 0.24)
      }
      return
    }
    if (what === 'cat') {
      tone(710, 0.239, 0.107, 0, 991, 'triangle')
      tone(988, 0.471, 0.083, 0.14, 583, 'triangle')
      return
    }
    if (what === 'snap') {
      tone(220, 0.063, 0.098, 0, 65, 'triangle')
      tone(385, 0.04, 0.157, 0.069, 70, 'triangle')
      return
    }
    if (what === 'harbor-bell') {
      for (const [n, t, level] of [
        [520, 0, 0.14],
        [1184, 0, 0.078],
        [1657, 0, 0.031],
        [520, 0.43, 0.053],
        [1184, 0.43, 0.028],
      ])
        tone(n, 1.28, level, t, n, 'triangle')
      return
    }
    if (what === 'fortune') {
      ;[392, 786, 1177, 1564, 2090].forEach((h, i) => tone(h, 4 - i * 0.41, 0.169 / (1 + i * 0.61)))
      return
    }
    const tune = {
      'school-bell': [659, 523, 587, 392],
      shop: [740, 988, 1110, 988, 740, 880],
      rail: [587, 784, 880, 1174],
      reveal: [523, 659, 784, 988, 1175, 1568],
      approach: [988, 784, 659, 523, 587, 784],
      arrive: [1174, 988, 784, 587],
      doors: [988, 740],
      soda: [1120, 1397, 1760],
      snack: [698, 880, 1174],
      start: [784, 1175],
      stamp: [587, 880],
    }[what] || [660, 988]
    tune.forEach((x, i) => melody(x, i * 0.161))
  },
  tick(s) {
    if (!this.enabled || ctx?.state !== 'running') return
    const t = s.t,
      dist = Math.hypot(s.x - 5.73, Math.max(0, Math.abs(s.z - s.rail.z) - 10))
    const indoors = s.inside || s.mode === 'ride'
    const under = !!s.shelter || s.shade
    const open = indoors ? 0.091 : under ? 0.57 : 1
    const amount = s.rain * (0.89 + 0.085 * Math.sin(s.t * 0.91) + 0.03 * Math.cos(s.t * 3.61))
    rainLeft.setTargetAtTime(amount * 0.27 * open, ctx.currentTime, 0.12)
    rainRight.setTargetAtTime(amount * 0.245 * open, ctx.currentTime, 0.12)
    roof.setTargetAtTime(amount * (indoors ? 0.18 : under ? 0.31 : 0.116), ctx.currentTime, 0.18)
    if (s.rain > 0.06 && t >= nextDrop) {
      const az = Math.random() * 1.86 - 0.93
      const pitch = s.shade ? 670 : under ? 1130 : 3300
      textureHit(
        pitch * (0.7 + Math.random()),
        s.shade ? 2.6 : 0.87,
        0.089 + Math.random() * 0.09,
        (indoors ? 0.058 : s.shade ? 0.31 : 0.119) * (0.55 + Math.random()),
        az,
      )
      nextDrop = t + (0.026 + Math.random() * 0.09) / (0.55 + amount)
    }
    if (s.flashAt > lastThunder && t >= s.flashAt + 1.67) {
      lastThunder = s.flashAt
      if (s.skyMode === 'storm' && t - s.flashAt < 3) {
        textureHit(86, 0.78, 3.42, indoors ? 0.46 : 1.13, -0.46, 0, 0.17)
        textureHit(62, 0.92, 3.64, indoors ? 0.36 : 0.81, 0.42, 0.42, 0.26)
        textureHit(195, 0.69, 1.55, indoors ? 0.11 : 0.26, -0.53, 0.08, 0.032)
      }
    }
    if (s.target === 2 && s.rain < 0.18 && !indoors && t > nextCricket) {
      const hz = 3520 + Math.random() * 480
      for (let i = 0; i < 4; i++) tone(hz, 0.095, 0.009, i * 0.112, hz * 1.08)
      nextCricket = t + 2 + Math.random() * 4.3
    }
    bed.setTargetAtTime(0.038 + 0.017 * Math.cos(t * 0.74), ctx.currentTime, 0.29)
    rail.setTargetAtTime((s.rail.travel ? 0.61 : 0.079) * Math.exp(-dist * 0.155), ctx.currentTime, 0.23)
    let river = Math.min(clamp((-s.z - 18) / 20, 0, 1) + clamp(1 - Math.abs(s.x + 27) / 11, 0, 1), 1)
    sea.setTargetAtTime((0.046 + 0.031 * Math.sin(t * 1.44)) * river, ctx.currentTime, 0.41)
    if (t > nextBird) {
      if (s.target !== 2 && s.rain < 0.16 && !indoors) {
        tone(2041, 0.16, 0.03, 0, 3180)
        tone(3020, 0.179, 0.025, 0.17, 1950)
        tone(2450, 0.131, 0.017, 0.36, 2860)
      }
      nextBird = t + 5 + Math.random() * 8
    }
    if (s.speed > 0.75 && t > nextStep) {
      tone(155, 0.124, 0.069, 0, 43, 'triangle')
      tone(423, 0.087, 0.012, 0.019, 100)
      if (!s.shelter && s.wet > 0.14) {
        foot *= -1
        textureHit(1200, 0.55, 0.195, 0.19 * s.wet, 0.37 * foot)
        textureHit(3680, 0.76, 0.231, 0.082 * s.wet, 0.44 * foot, 0.032)
      }
      nextStep = t + (s.speed > 4 ? 0.293 : 0.443)
    }
    if (s.rail.travel && dist < 9 && t > nextBell) {
      if (s.express) {
        const { line, d, velocity } = s.express
        const tunnel = line === 3 && d > 241 && d < 369,
          bridge = line === 3 ? d > 430 && d < 765 : d > 508 && d < 640
        for (let j = 0; j < (tunnel ? 4 : 2); j++) {
          const lag = j * 0.135
          textureHit(bridge ? 640 : 350, 0.7, 0.094, j < 2 ? 0.071 : 0.025, j % 2 ? 0.32 : -0.32, lag)
          tone(bridge ? 141 : 91, tunnel ? 0.51 : 0.167, j < 2 ? 0.077 : 0.032, lag, 55)
        }
        nextBell = t + Math.min(1.65, 10 / Math.max(2, velocity))
      } else {
        tone(1014, 0.87, 0.053)
        tone(2016, 0.51, 0.012)
        nextBell = t + 1.05
      }
    }
    if (t >= nextNote) {
      const n = notes[phrase % 32]
      if (n) melody(440 * Math.pow(2, (n - 69) / 12), 0, 0.049)
      if (phrase % 4 === 0)
        melody([196, 164.81, 146.83, 123.47, 130.81, 164.81, 146.83, 196][(phrase / 4) % 8], 0, 0.061)
      nextNote = t + 0.597 + (phrase % 32 === 31 ? 5.8 : 0)
      phrase++
    }
  },
}
