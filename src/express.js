import { clamp, pi, mix } from './kit.js'
import { audio } from './sound.js'
import { recordRide, stations, stops } from './journey.js'
import { venueFits } from './terminal-venues.js'
import { beachHeight, pierFits, pierHeight, pierView } from './harbor-pier.js'
import { fieldRest } from './inaho-rest.js'
import { inahoFits } from './inaho-town.js'
import { stationGuideNear, stationGuideFits } from './trail-guides.js'

export const length = 1080
export const lines = {
  3: {
    sign: -1,
    duration: 108,
    code: 'S04',
    jp: '七里海岸',
    latin: 'SHICHIRI BEACH',
    tint: '#126d84',
    hint: '穿山隧道 · 跨海长桥 · 白灯塔',
    stages: [
      [0, '樱川町'],
      [38, '潮风水道'],
      [110, '海湾人家'],
      [241, '青岬隧道'],
      [369, '出海口'],
      [450, '潮见大桥'],
      [748, '白灯塔'],
      [922, '海滨道口'],
      [1035, '七里海岸'],
    ],
    bends: [0, 0, 11, 3, -13, -8, 17, 28, 6, -9, -7, 0, 0],
    // Spread the descent to the lighthouse so the rails clear both ends of the level cabin.
    heights: [0, 0, 1.8, 4, 6.4, 8.8, 10.2, 9.1, 6.8, 4.45, 2, 0, 0],
  },
  4: {
    sign: 1,
    duration: 116,
    code: 'S05',
    jp: '稲穂原',
    latin: 'INAHOHARA',
    tint: '#677934',
    hint: '水田 · 向日葵 · 赤桥 · 风车丘',
    stages: [
      [0, '樱川町'],
      [49, '花见堤'],
      [94, '青叶村'],
      [181, '镜田'],
      [336, '向日葵坡'],
      [508, '红川铁桥'],
      [640, '风车之丘'],
      [837, '稻田与鸟居'],
      [1030, '稻穗原'],
    ],
    bends: [0, 0, -11, -4, 21, 15, -6, -14, -3, 15, 6, 0, 0],
    heights: [0, 0, 1, 2, 3, 5, 7, 6, 4, 2, 1, 0, 0],
  },
}
export const stationZ = (id) => stops[id] ?? stops[1] + lines[id].sign * length
export const lineOf = (s) => s.express?.line || s.region || 0
export const localZ = (s) => s.z - stationZ(s.region)
export function stage(line, d) {
  const z = Z(line, d)
  if (Math.abs(z - stops[0]) < 10) return stations[0]
  if (Math.abs(z - stops[2]) < 10) return stations[2]
  return lines[line].stages.filter(([x]) => x <= Math.max(0, d)).at(-1)[1]
}
export const tunnel = (d) => clamp(Math.min((d - 241) / 10, (369 - d) / 10), 0, 1)
export const onBridge = (line, d) =>
  line === 3 ? (d >= 39 && d < 104) || (d > 370 && d < 765) : d > 508 && d < 640
// Uniform cubic Hermite spans give a straight approach and a continuous tangent.
function spline(knots, d) {
  const t = clamp(d / 90, 0, 12),
    j = Math.min(11, Math.floor(t)),
    u = t - j
  const a = knots[j],
    b = knots[j + 1]
  const v = j <= 1 ? 0 : (b - knots[j - 1]) * 0.5,
    w = j === 0 || j >= 10 ? 0 : (knots[j + 2] - a) * 0.5
  return a + (b - a) * u * u * (3 - 2 * u) + u * (1 - u) * (v * (1 - u) - w * u)
}
export const X = (line, d) => 5.73 + spline(lines[line].bends, d)
export const Y = (line, d) => spline(lines[line].heights, d)
export const Z = (line, d) => -2 + lines[line].sign * d
export const heading = (line, d) => Math.atan((X(line, d + 1) - X(line, d - 1)) * 0.5 * lines[line].sign)
export const views = ['自由走动', '观景侧窗', '前方展望', '对侧车窗']
export const sightsOutside = {
  3: [
    [-24, -12, '灯塔脚下', 0.36, 0.52],
    [-34, 16, '白沙滩', 1.56, 0.03],
    [1, 16, '海边道口', -0.53, 0.04],
  ],
  4: [
    [-21, -18, '花田小径', 1.45, 0.03],
    [14, 12, '风车丘', -2.09, 0.55],
    [-17, 24, '稻荷鸟居', 1.57, 0.16],
  ],
}
export function ground(s, x, z) {
  const dz = z - stationZ(s.region)
  if (x > 7.6 && x < 11.5 && Math.abs(dz) < 11) return 0.128
  if (s.region === 3 && x < -21) return pierHeight(x, dz) ?? beachHeight(x)
  return 0
}
export function regionalFits(s, x, z) {
  const t = z - stationZ(s.region)
  if (!stationGuideFits(s.region, x, t)) return false
  if (
    (s.region !== 3 && x < -42) ||
    x > (s.region === 3 ? 46 : 41) ||
    Math.abs(t) > (s.region === 3 ? 49 : 41)
  )
    return false
  if (Math.abs(x - 5.73) < 1.94 && Math.abs(Math.abs(t) - 16) > 2.8) return false
  if (Math.abs(x - 10.91) < 0.42 && Math.abs(t) < 11 && Math.abs(t - Math.round(t / 5) * 5) < 0.46)
    return false
  if (s.region === 3) {
    if (!pierFits(x, t)) return false
    if (Math.hypot(x + 27, t + 20) < 2.2) return false
    if (x > 16 && [-31, -8, 25, 35].some((k) => Math.abs(t - k) < 3.9) && x < 25) return false
    if (!venueFits(s.region, x, t)) return false
  } else {
    if (Math.hypot(x - 26, t - 19) < 2.4) return false
    if (!inahoFits(x, t)) return false
  }
  return true
}
export function regionalPrompt(s) {
  const t = localZ(s)
  if (stationGuideNear(s.region, s.x, t)) return { id: 'trail-guide', name: '看车站散步指南' }
  if (s.x > 7.5 && Math.hypot(s.x - 9.6, Math.max(0, Math.abs(t) - 5)) < 5)
    return { id: 'return', name: '乘车返回樱川町' }
  if (s.region === 3 && Math.abs(s.x - pierView[0]) < 1.5 && Math.abs(t - pierView[1]) < 0.95)
    return { id: 'look', name: '在旧栈桥看红帆', yaw: 2.04, pitch: -0.05 }
  if (s.region === 4 && Math.abs(s.x - fieldRest.x) < 1.2 && t > fieldRest.z - 1.34 && t < fieldRest.z - 0.24)
    return { id: 'field-rest', name: '坐在田边看鸟居' }
  const item = sightsOutside[s.region].find(([x, z]) => Math.hypot(x - s.x, t - z) < 4)
  return item ? { id: 'look', name: '欣赏' + item[2], yaw: item[3], pitch: item[4] } : null
}
export function positionView(s, index) {
  const e = s.express
  if (!e) return
  e.auto = false
  e.shift = null
  e.view = index
  s.seat = 0
  s.aisle = index === 2 ? e.dir * 4.05 : 0
  s.yaw = index === 1 ? pi / 2 : index === 3 ? -pi / 2 : e.dir === 1 ? pi : 0
  s.pitch = index === 2 ? -0.075 : -0.026
  s.speed = s.stepZ = s.stepX = 0
}
export function expressService(s, stop, note, panel) {
  const rail = s.rail
  function start(line, origin) {
    if (!lines[line] || s.express || s.mode !== 'walk' || (s.region && s.region !== line)) return
    if (!s.region && stops[origin] == null) return
    if (s.region && s.near?.id !== 'return') return
    panel()
    stop()
    const info = lines[line],
      back = !!s.region,
      from = back ? line : origin,
      startD = back ? length : (stops[from] - stops[1]) * info.sign,
      to = back ? 1 : line
    s.started = true
    s.near = null
    s.trip = { from, to, minute: Math.floor(s.minute), scenic: true, boarded: s.t }
    s.waiting = -1
    s.mode = 'ride'
    s.express = {
      line,
      back,
      dir: info.sign * (back ? -1 : 1),
      d: startD,
      startD,
      elapsed: 0,
      wait: s.networkState ? 6 : 3,
      duration: info.duration,
      auto: !s.quietMotion,
      event: Math.floor(Math.random() * 3),
      view: 0,
      velocity: 0,
    }
    Object.assign(rail, {
      z: stationZ(from),
      travel: false,
      timer: s.express.wait,
      duration: info.duration,
      dir: s.express.dir,
      i: from,
      doors: 1,
    })
    s.x = 5.73
    s.z = rail.z
    s.eye = 1.902
    s.yaw = pi / 2
    s.pitch = -0.02
    s.seat = 0
    s.aisle = s.networkState ? ((s.networkState.slot || 0) - 3.5) * 0.83 : 0
    s.z += s.aisle
    audio.cue('rail')
    note('开往 ' + stations[to] + ' · 按 E 切换观景视角', 3)
  }
  function finish(credit = true) {
    const to = s.trip.to
    Object.assign(rail, { z: stationZ(to), i: to, dir: 1, travel: false, timer: 16, doors: 1 })
    if (credit) recordRide(s)
    stop()
    s.mode = 'walk'
    s.region = to === 1 ? 0 : to
    s.zone = 2
    s.x = 9.14
    s.z = stationZ(to) + 2.2
    s.yaw = 0.52
    s.pitch = -0.02
    s.eye = 1.72
    s.express = s.trip = null
    s.seat = s.aisle = 0
    if (credit) {
      audio.cue('arrive')
      note('到站 · ' + stations[to] + '　纪念车票已收藏', 3.2)
    }
  }

  function tick(dt) {
    const e = s.express
    if (!e) return
    e.elapsed += dt
    const t = e.elapsed - e.wait,
      n = e.duration
    if (t >= n) return finish()
    rail.travel = t >= 0
    rail.timer = t < 0 ? -t : n - t
    const door = clamp(-t - 0.2, 0, 1)
    if (rail.doors === 1 && door < 1) audio.cue('doors')
    rail.doors = door
    // Integrate a smooth acceleration ramp followed by cruise and symmetric braking.
    const a = 13,
      distance = e.back ? length : length - e.startD,
      v = distance / (n - a),
      u = clamp(Math.min(t, n - t) / a, 0, 1)
    const x = Math.min(Math.max(t, 0), n - t)
    const dist = x < a ? v * a * u * u * u * (1 - u * 0.5) : v * (x - a * 0.5)
    const old = e.d
    e.velocity = v * u * u * (3 - 2 * u)
    const travelled = t > n / 2 ? distance - dist : dist
    e.d = e.startD + (e.back ? -travelled : travelled)
    rail.z = Z(e.line, e.d)
    if (e.auto && t > 1.5 && !s.photo) {
      const [entry, exit] = e.line === 3 ? [207, 421] : [483, 643]
      // Look down the line through both town gates, then ease back to the window.
      const approach = Math.min((t - 1.5) / 2, (e.d + 4) / 14, (92 - e.d) / 24)
      const u = clamp(Math.max(approach, Math.min(e.d - entry, exit - e.d) / 25), 0, 1)
      const pan = u * u * (3 - 2 * u)
      s.seat = 0
      e.view = pan > 0.5 ? 2 : 1
      const normal =
        e.line === 4 && e.d > 650 && e.d < 855 ? 0.174 : e.line === 3 && e.d > 741 ? 0.108 : 0.015
      s.pitch += (mix(normal, -0.075, pan) - s.pitch) * Math.min(dt * 2.1, 1)
      s.yaw = mix(pi / 2 + e.dir * 0.12, e.dir === 1 ? pi : 0, pan)
      s.aisle = e.dir * 4.05 * clamp((pan - 0.42) / 0.58, 0, 1)
      e.shift = -1.02 * clamp((0.42 - pan) / 0.42, 0, 1) * clamp((t - 1.5) * 0.7, 0, 1)
    }
    if (e.line === 3 && ((e.back && old >= 241 && e.d < 241) || (!e.back && old <= 369 && e.d > 369)))
      audio.cue('reveal')
    if (t > n - 9 && !e.announced) {
      e.announced = true
      audio.cue('approach')
      note('即将到达 · ' + stations[s.trip.to])
    }
    const shift = e.auto && e.shift != null ? e.shift : e.view === 1 ? -1.02 : e.view === 3 ? 1.02 : 0
    s.x = 5.73 + s.seat * 0.826 + shift
    s.z = rail.z + s.aisle
  }
  return { start, tick, finish }
}
