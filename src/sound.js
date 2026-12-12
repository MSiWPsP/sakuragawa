import { clamp } from './kit.js'
// A small procedural soundscape. All sources start inside a user gesture.
let ctx, out, bed, rail, sea, noise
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
function rustle(freq, q = 1) {
  const src = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    gain = ctx.createGain()
  f.type = 'bandpass'
  f.frequency.value = freq
  f.Q.value = q
  src.buffer = noise
  src.loop = true
  gain.gain.value = 0
  src.connect(f).connect(gain).connect(out)
  src.start()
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
}
const notes = [
  76, 79, 81, 0, 83, 81, 79, 0, 74, 76, 79, 74, 0, 71, 0, 0, 72, 76, 79, 0, 83, 86, 88, 83, 81, 79, 0, 76,
  74, 0, 71, 0,
]
export const audio = {
  enabled: false,
  toggle() {
    if (!window.AudioContext) return false
    if (!ctx) initialize()
    ctx.resume().catch(() => {})
    this.enabled = !this.enabled
    out.gain.setTargetAtTime(this.enabled ? 0.52 : 0, ctx.currentTime, 0.07)
    if (this.enabled) this.cue('start')
    return this.enabled
  },
  cue(what) {
    if (!this.enabled) return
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
    if (what === 'fortune') {
      ;[392, 786, 1177, 1564, 2090].forEach((h, i) => tone(h, 4 - i * 0.41, 0.169 / (1 + i * 0.61)))
      return
    }
    const tune = {
      shop: [740, 988, 1110, 988, 740, 880],
      rail: [587, 784, 880, 1174],
      soda: [1120, 1397, 1760],
      snack: [698, 880, 1174],
      start: [784, 1175],
      stamp: [587, 880],
    }[what] || [660, 988]
    tune.forEach((x, i) => melody(x, i * 0.161))
  },
  tick(s) {
    if (!this.enabled) return
    const t = s.t,
      dist = Math.hypot(s.x - 5.73, Math.max(0, Math.abs(s.z - s.rail.z) - 10))
    bed.setTargetAtTime(0.038 + 0.017 * Math.cos(t * 0.74), ctx.currentTime, 0.29)
    rail.setTargetAtTime((s.rail.travel ? 0.61 : 0.079) * Math.exp(-dist * 0.155), ctx.currentTime, 0.23)
    let river = Math.min(clamp((-s.z - 18) / 20, 0, 1) + clamp(1 - Math.abs(s.x + 27) / 11, 0, 1), 1)
    sea.setTargetAtTime((0.046 + 0.031 * Math.sin(t * 1.44)) * river, ctx.currentTime, 0.41)
    if (t > nextBird) {
      if (s.target !== 2) {
        tone(2041, 0.16, 0.03, 0, 3180)
        tone(3020, 0.179, 0.025, 0.17, 1950)
        tone(2450, 0.131, 0.017, 0.36, 2860)
      }
      nextBird = t + 5 + Math.random() * 8
    }
    if (s.speed > 0.75 && t > nextStep) {
      tone(155, 0.124, 0.069, 0, 43, 'triangle')
      tone(423, 0.087, 0.012, 0.019, 100)
      nextStep = t + (s.speed > 4 ? 0.293 : 0.443)
    }
    if (s.rail.travel && dist < 9 && t > nextBell) {
      tone(1014, 0.87, 0.053)
      tone(2016, 0.51, 0.012)
      nextBell = t + 1.05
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
