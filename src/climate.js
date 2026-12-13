import { clamp, mix } from './kit.js'

// One town minute per real second at normal speed. Train and walking times
// always run in real seconds, including when the sunlight is held still.
export const weatherNames = { auto: '自动', sun: '晴天', rain: '小雨', storm: '雷雨', clearing: '雨后' }
export const clockText = (m) =>
  [Math.floor(m / 60), Math.floor(m % 60)].map((v) => String(v).padStart(2, '0')).join(':')
export function climate() {
  return {
    minute: 930,
    pace: 1,
    weather: 'auto',
    weatherAge: 0,
    skyMode: 'sun',
    rain: 0,
    wet: 0,
    cloud: 0,
    nextFlash: 0,
    flashAt: -100,
    flash: 0,
    parasol: false,
    shelter: '',
    shade: false,
    reflections: 'auto',
    wind: 0,
    gust: 0,
  }
}
function cycle(t) {
  const second = t % 368
  if (second < 132) return 'sun'
  if (second < 202) return 'rain'
  if (second < 244) return 'storm'
  if (second < 277) return 'rain'
  return second < 335 ? 'clearing' : 'sun'
}
export function setMinute(s, minute) {
  // A fixed-step sum can fall a few picoseconds short of a whole minute.
  const boundary = Math.round(minute)
  s.minute = (Math.abs(minute - boundary) < 1e-8 ? boundary : minute) % 1440
  const hr = s.minute / 60
  s.target = hr < 5.15 || hr >= 19.24 ? 2 : hr < 6.55 || hr >= 17.15 ? 1 : 0
}
export function forecast(s, code) {
  s.weather = code
  s.weatherAge = 0
  s.skyMode = code === 'auto' ? 'sun' : code
  s.nextFlash = 0
}
export function tickClimate(s, dt) {
  if (!s.panel) setMinute(s, s.minute + dt * s.pace)
  s.weatherAge += dt
  const sky = (s.skyMode = s.weather === 'auto' ? cycle(s.weatherAge) : s.weather)
  const storm = sky === 'storm',
    rainy = storm || sky === 'rain'
  const settle = (v, to, speed) =>
    Math.abs(v - to) < 0.0005 ? to : mix(v, to, 1 - Math.exp(-dt * speed))
  s.cloud = settle(s.cloud, storm ? 1 : rainy ? 0.79 : sky === 'clearing' ? 0.18 : 0, rainy ? 0.94 : 0.55)
  s.rain = settle(s.rain, storm ? 1 : rainy ? 0.46 : 0, rainy ? 0.78 : 1.35)
  // Drain over a longer interval than the clouds take to part.
  if (rainy) s.wet = settle(s.wet, storm ? 1 : 0.9, 0.67)
  else if (sky === 'clearing') s.wet = settle(s.wet, 0.79, 0.75)
  else s.wet = Math.max(0, s.wet - dt / 51)
  if (!storm) s.nextFlash = 0
  else if (!s.nextFlash) s.nextFlash = s.t + 6
  else if (s.t >= s.nextFlash) {
    s.flashAt = s.t
    s.nextFlash = s.t + 16 + 5 * Math.sin(s.t * 2.8)
  }
  s.flash = storm && !s.quietMotion ? Math.exp(-4.5 * (s.t - s.flashAt)) : 0
  s.wind = (0.115 + 0.095 * Math.sin(s.t * 0.59) + 0.048 * Math.sin(s.t * 1.52)) * (0.62 + s.rain)
  s.gust += dt * (1 + s.rain * 0.72)
}
export function climateState(s) {
  return {
    time: clockText(s.minute),
    minute: +s.minute.toFixed(3),
    speed: s.pace,
    weather: s.weather,
    conditions: s.skyMode,
    rain: +s.rain.toFixed(3),
    wet: +s.wet.toFixed(3),
    cloud: +s.cloud.toFixed(3),
    night: +s.night.toFixed(3),
    shelter: s.shelter,
    umbrella: s.shade,
    carry: s.parasol,
    reflection: s.reflections,
    reflecting: !!s.roadMirror,
  }
}
