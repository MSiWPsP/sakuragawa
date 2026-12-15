import { aobaFits, atAoba, onAobaPath, shop as aobaShop, inShop, teaPrompt, teas, teaSide } from './aoba-walk.js'
import { fieldRest } from './inaho-rest.js'
import {
  expressService,
  positionView,
  regionalFits,
  regionalPrompt,
  ground,
  stage,
  views,
  stationZ,
  localZ,
} from './express.js'
import { venueAt, venueSheet } from './terminal-venues.js'
import { rooms, roomAt, visitActions, coffeeInHand, coffee, roomPrompt } from './visits.js'
import { updateCats, catPositions } from './cats.js'
import { updateShelter } from './shelter.js'
import { climate, setMinute, forecast, tickClimate, climateState, weatherNames } from './climate.js'
import { obstacles, interactions, TAU, sin, cos, clamp, mix } from './kit.js'
import { moveCard } from './postcards.js'
import { inHillWalk, hillTile, hillStep } from './hanamizaka.js'
import { seawallView } from './old-seawall.js'
import { riverSeat } from './riverwalk.js'
import { stops, railX } from './rail.js'
import { heightAt, bridges } from './places.js'
import { audio } from './sound.js'
import {
  stations as destinations,
  blank,
  pocket,
  shopping,
  count,
  total,
  shelf,
  clearCart,
  recordRide,
  platform,
  handItem,
  savePocket,
  goods,
  atTill,
} from './journey.js'

export const sights = [
  {
    name: '樱川站前',
    x: -0.64,
    z: 18.994,
    yaw: 0.015,
    pitch: 0.105,
    icon: 'flower',
    tip: '电车穿过樱花街',
  },
  {
    name: '春日便利店',
    x: -8.41,
    z: 12.164,
    yaw: 0.078,
    pitch: 0.056,
    icon: 'store',
    tip: '挑选饭团，找葵结账',
  },
  {
    name: '樱川电车站',
    x: 9.105,
    z: 2.89,
    yaw: 0.429,
    pitch: 0.079,
    icon: 'train',
    tip: '选站乘车，收集车票',
  },
  {
    name: '花见桥',
    x: -20.474,
    z: 11.026,
    yaw: 1.57,
    pitch: 0.093,
    icon: 'bridge',
    tip: '沿河寻找三座拱桥',
  },
  {
    name: '樱川神社',
    x: 35,
    z: 14.15,
    yaw: 0,
    pitch: 0.132,
    icon: 'shrine',
    tip: '穿过鸟居，摇铃求签',
  },
  {
    name: '海岸通',
    x: -10.228,
    z: -35.929,
    yaw: -0.314,
    pitch: 0.089,
    icon: 'water',
    tip: '找一张长椅看海',
  },
]
const duration = (i, j) => Math.abs(stops[i] - stops[j]) / 4.29 + 1.51
export function remaining(s) {
  const r = s.rail
  if (s.waiting < 0) return 0
  const next = r.i + (r.travel ? r.dir : 0)
  const d =
    r.timer +
    duration(next, s.waiting) * (next === s.waiting ? 0 : 1) +
    (r.travel && next !== s.waiting ? 0.64 : 0) +
    (Math.abs(s.waiting - next) === 2 ? 2.15 : 0)
  return Math.max(1, Math.ceil(d))
}
const fortunes = [
  '大吉 · 春风会捎来一个好消息',
  '中吉 · 沿着河走，会遇见意外的风景',
  '小吉 · 今天适合搭一班慢车',
  '吉 · 慢一点，花还在开',
  '大吉 · 想念的人也正在想你',
]
const $ = (id) => document.getElementById(id)
export function walk(screen, life) {
  let stamps = 1
  try {
    stamps = Number(localStorage.getItem('sakuragawa.journey')) || 1
  } catch {}
  const rail = { z: -2, i: 1, dir: 1, timer: 12.5, travel: false, duration: 0, doors: 1 }
  const s = {
    ...sights[0],
    t: 0,
    mode: 'walk',
    panel: '',
    near: null,
    stamps,
    zone: 0,
    rail,
    pocket: pocket(),
    cart: blank(),
    item: null,
    trip: null,
    seat: 0,
    aisle: 0,
    life,
    ...climate(),
    target: 0,
    fov: 62,
    photo: false,
    hidden: false,
    waiting: -1,
    speed: 0,
    bob: 0,
    stride: 0,
    stepX: 0,
    stepZ: 0,
    lift: 0,
    vx: 0,
    vz: 0,
    eye: 1.59,
    lean: 0,
    moved: false,
    sea: null,
    hillTile: -1,
    hillSequence: 0,
    toast: '',
    until: 0,
    inside: false,
    region: 0,
    express: null,
    petTime: -20,
    fortuneTime: -20,
    started: false,
    locked: false,
    low: false,
    quietMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  }
  const keys = new Set(),
    stick = { x: 0, y: 0 }
  function note(msg, duration = 3) {
    s.toast = msg
    s.until = s.t + duration
  }
  function release() {
    if (document.pointerLockElement) document.exitPointerLock()
  }
  function stop() {
    keys.clear()
    stick.x = stick.y = s.vx = s.vz = s.speed = s.stepX = s.stepZ = 0
    $('thumb').style.transform = 'translate(0,0)'
  }
  function panel(id = '') {
    s.seawall = false
    release()
    stop()
    s.photo = false
    s.hidden = false
    s.panel = s.panel === id ? '' : id
  }
  const express = expressService(s, stop, note, panel)
  const venue = visitActions(s, panel, note, stop)
  const shop = shopping(s, panel, note)
  function clearTrip() {
    s.seat = s.aisle = 0
    s.trip = null
    s.waiting = -1
  }
  function warp(i) {
    if (s.express) return
    if (s.region) Object.assign(rail, { i: 1, z: -2, doors: 1, timer: 16, dir: 1, travel: false })
    s.region = 0
    const to = sights[i] || rooms[i - sights.length]
    if (!to) return
    panel()
    clearTrip()
    const returned = clearCart(s)
    s.petView = null
    s.lean = 0
    s.mode = 'walk'
    s.waiting = -1
    s.sea = null
    s.tea = null
    s.inAobaShop = false
    s.x = to.x
    s.z = to.z
    s.yaw = to.yaw
    s.pitch = to.pitch
    s.eye = heightAt(s.x, s.z) + 1.59
    s.zone = sights[i] ? i : 0
    s.room = null
    s.terminalVenue = null
    s.townAction = ''
    s.moved = i !== 0
    s.started = true
    s.until = 0
    s.inside = false
    s.near = null
    s.fortune = null
    s.fortuneTime = -20
    if (i === 0) {
      Object.assign(rail, { z: -2, i: 1, dir: 1, timer: 17, travel: false, doors: 1 })
    }
    if (sights[i]) visit(i)
    if (returned) note('未结账的商品已放回货架')
  }
  function visit(i) {
    if (s.stamps & (1 << i)) return
    s.stamps |= 1 << i
    try {
      localStorage.setItem('sakuragawa.journey', s.stamps)
    } catch {}
    audio.cue('stamp')
    note(s.stamps === 63 ? '六枚纪念章已集齐 · 谢谢你来樱川町' : '收集纪念章 · ' + sights[i].name, 2.95)
  }
  function setTime() {
    setMinute(s, [1070, 1215, 930][s.target])
    s.started = true
  }
  function snapMode() {
    s.seawall = false
    s.photo = !s.photo
    s.hidden = false
    s.fov = 62
    release()
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.documentElement.requestFullscreen)
        await document.documentElement.requestFullscreen()
      else note('在浏览器中横屏体验更佳')
    } catch {
      note('当前窗口不支持全屏')
    }
  }
  function leave(arrived = false) {
    if (s.waiting >= 0) note('已取消候车')
    if (s.mode === 'ride') {
      s.x = 9.113
      s.z = stops[rail.i] + 2.81
      s.yaw = 0.44
      s.pitch = 0.057
      s.eye = 1.703
      if (arrived) {
        recordRide(s)
        audio.cue('arrive')
        note('到站了 · ' + destinations[rail.i] + '　纪念车票已收好')
      } else note('已返回 ' + destinations[rail.i] + ' 站台')
    }
    if (s.sea) {
      ;[s.x, s.z, s.yaw, s.pitch] = s.sea
      s.sea = null
    }
    stop()
    s.mode = 'walk'
    clearTrip()
  }
  function board() {
    if (s.trip?.to >= 3) return express.start(s.trip.to, rail.i)
    s.waiting = -1
    s.mode = 'ride'
    if (s.trip) rail.dir = Math.sign(s.trip.to - rail.i)
    else s.trip = { from: rail.i, to: rail.i + rail.dir, scenic: false }
    s.trip.minute = Math.floor(s.minute)
    s.trip.boarded = s.t
    s.seat = s.aisle = 0
    s.yaw = 1.791
    s.pitch = 0.017
    rail.timer = s.trip.scenic ? 3.2 : Math.min(rail.timer, 1.35)
    s.x = railX
    s.z = rail.z
    s.eye = 1.906
    stop()
    s.near = null
    note('下一站 · ' + destinations[rail.i + rail.dir], 2.657)
    audio.cue('rail')
  }
  function requestTrain(from, to) {
    s.started = true
    if (to !== undefined) s.trip = { from, to, scenic: true }
    if (rail.i === from && !rail.travel) board()
    else {
      s.waiting = from
      if (!rail.travel) {
        rail.dir = Math.sign(from - rail.i)
        rail.timer = Math.min(rail.timer, 0.48)
      }
      note((to >= 3 ? destinations[to] + '方向' : '已候车') + ' · 到站后自动上车')
    }
  }
  function secondary() {
    if (s.photo || s.panel) return
    if (s.region && !s.express) return panel('railmap')
    if (s.express) {
      s.express.auto = false
      if (s.express.view) {
        s.express.view = 0
        s.aisle = 0
      }
    }
    if (s.mode === 'ride') {
      s.seat = s.seat ? 0 : sin(s.yaw) >= 0 ? 1 : -1
      if (s.seat) {
        s.yaw = (s.seat * Math.PI) / 2
        s.pitch = 0.045
        s.aisle =
          s.express && s.networkState
            ? (((s.networkState.slot || 0) % 3) - 1) * 0.71
            : clamp(s.aisle, -0.87, 0.87)
      }
      audio.cue('pick')
    } else if (platform(s) >= 0 && s.waiting < 0) {
      const from = platform(s)
      s.destination = from === 1 ? 0 : 1
      panel('pass')
    } else if (s.inside) panel('shop')
    else if (coffeeInHand(s)) coffee(s, note)
    else if (s.room) venue(s.near?.id === 'visit-menu' ? 'chat' : 'menu')
  }
  function finishTea() {
    if (!s.tea) return
    const {focus,yaw,pitch} = s.tea
    if (s.yaw === focus[0] && s.pitch === focus[1]) {
      s.yaw = yaw
      s.pitch = pitch
    }
    s.tea = null
  }
  function interact() {
    if (s.photo) return
    if (s.express) {
      positionView(s, (s.express.view + 1) % 4)
      note(views[s.express.view], 1.3)
      return
    }
    if (s.near?.id === 'trail-guide') return command('trail-guide')
    if (s.near?.id === 'return') return express.start(s.region)
    if (s.near?.id === 'town-venue' && s.terminalVenue) {
      s.townAction = ''
      return panel('town-venue')
    }
    if (s.near?.id === 'look') {
      s.yaw = s.near.yaw
      s.pitch = s.near.pitch
      snapMode()
      return
    }
    if (s.mode === 'ride' && s.trip.scenic && rail.travel) {
      s.trip.to = rail.i + rail.dir
      note('将在 ' + destinations[s.trip.to] + ' 下车')
      return
    }
    if (s.mode !== 'walk' || s.waiting !== -1) {
      leave(s.mode === 'ride' && !rail.travel && s.trip.from !== rail.i)
      return
    }
    const a = s.near
    if (a?.id === 'cat' && s.petView) return
    if (!a) return
    if (a.id.startsWith('visit-')) return venue(a.id.slice(6))
    if (a.id === 'postbox') {
      if (moveCard(s.pocket, 'printed', 'sent')) {
        savePocket(s)
        audio.cue('stamp')
        note('寄出啦。下次到邮局柜台取回信。', 3)
      } else
        note(
          s.pocket.postcard?.phase === 'sent' ? '已经寄出，回信在邮局柜台。' : '这里收冲印好的明信片。',
          2.6,
        )
      return
    }
    s.started = true
    if (a.id.startsWith('rail')) {
      secondary()
      return
    }
    if (a.id === 'checkout') {
      shop.check()
      return
    }
    if (a.id === 'snack') {
      shop.take(a.item)
      return
    }
    if (a.id === 'resident') {
      s.speech = life.talk(a.person, s)
      note(s.speech, 3.35)
      return
    }
    if (!a.id.startsWith('hill-') && a.id !== 'seawall') audio.cue(a.id)
    switch (a.id) {
      case 'seawall':
        stop()
        Object.assign(s, seawallView(s))
        break
      case 'fortune':
        s.fortuneTime = s.t
        s.fortune = fortunes[Math.floor(Math.random() * fortunes.length)]
        note(s.fortune, 5)
        break
      case 'soda':
        if (s.pocket.yen < goods[2].price) {
          panel('pocket')
          break
        }
        s.pocket.yen -= goods[2].price
        s.pocket.bag[2]++
        savePocket(s)
        handItem(s, 2)
        note('咔哒！樱花汽水已放入随身包 · ¥' + goods[2].price)
        break
      case 'cat':
        s.petTime = s.t
        if (!s.quietMotion && !s.photo) {
          const yaw = Math.atan2(s.x - a.x, s.z - a.z) - s.yaw
          const pan = Math.atan2(sin(yaw), cos(yaw))
          if (Math.abs(pan) < 1.27) {
            const d = Math.hypot(s.x - a.x, s.z - a.z)
            // Lean in for the stroke without moving the player's collider
            // or letting the camera through a shop wall or the cat's shelter.
            const toward = s.yaw + pan
            let lean = 0
            while (
              lean + 0.04 < d - 0.79 &&
              fits(s.x - sin(toward) * (lean + 0.04), s.z - cos(toward) * (lean + 0.04))
            )
              lean += 0.04
            s.petView = {
              pitch: s.pitch,
              yaw: s.yaw,
              pan,
              d,
              lean,
              amount: 0,
              cat: a,
              left: s.shade,
            }
          }
        }
        s.speech = '喵～ 小猫蹭了蹭你的手心'
        note(s.speech, 2.57)
        break
      case 'tea-brew': {
        const side = teaSide(s.z)
        s.tea = { side, start: s.t, pitch: s.pitch, yaw: s.yaw }
        const dz = aobaShop.z + (side ? -.85 : .85) - s.z
        const dx = s.x - (aobaShop.x - .98)
        s.yaw = Math.atan2(dx, -dz)
        s.pitch = -Math.atan2(.32, Math.hypot(dx, dz))
        s.tea.focus = [s.yaw,s.pitch]
        s.until = 0
        audio.cue('pick')
        break
      }
      case 'tea-wait':
        break
      case 'tea-sip': {
        if (!s.tea || s.t - s.tea.start < 2.4) break
        const side = s.tea.side
        const bit = 1 << side
        const fresh = !(s.pocket.aobaTea & bit)
        s.pocket.aobaTea = (s.pocket.aobaTea | bit) & 3
        finishTea()
        audio.cue('sip')
        savePocket(s)
        note(fresh ? '收下「青叶村 · '+teas[side]+'」茶签，随身包里可查看。' : '喝完一杯'+teas[side]+'，把杯子放回茶盘。', 3.2)
        break
      }
      case 'aoba-note':
        note(s.rain > 0.18 ? '黑板上写着：湿雨伞请靠左，热茶在里手。' : '黑板上写着：新茶到货，从中间进店，左边新茶，右边焙茶。', 4)
        break
      case 'field-rest':
        s.sea = [s.x, s.z, s.yaw, s.pitch]
        s.x = fieldRest.x
        s.z += fieldRest.z + 0.07 - localZ(s)
        s.yaw = -1.23
        s.pitch = 0.008
        s.mode = 'sit'
        stop()
        note(s.rain > 0.18 ? '雨落在瓦上，鸟居在稻田那一边。' : '停一会儿，看风穿过田埂。', 3)
        break
      case 'river-rest':
        s.sea = [s.x, s.z, s.yaw, s.pitch]
        Object.assign(s, riverSeat)
        s.mode = 'sit'
        stop()
        note(s.rain > 0.18 ? '坐在檐下，雨滴沿着屋瓦滑进河里。' : '水把花瓣朝着海岸通带走了。', 3)
        break
      case 'river':
        note('花瓣顺水漂向了海湾')
        s.yaw = 0
        s.pitch = -0.074
        break
      case 'hill-clock': {
        const next = s.rail.i + (s.rail.travel ? s.rail.dir : 0)
        note(
          s.rail.i === 2 && !s.rail.travel
            ? '花见坂正在停靠，想乘车请沿坡道下去。'
            : '下一站：' + destinations[next] + '。沿坡道回站前约半分钟。',
          3.4,
        )
        break
      }
      case 'hill-seat':
        s.sea = [s.x, s.z, s.yaw, s.pitch]
        s.x = 19.24
        s.z = 60.7
        s.yaw = 0.47
        s.pitch = -0.092
        s.mode = 'sit'
        stop()
        break
      case 'sea':
        s.sea = [s.x, s.z, s.yaw, s.pitch]
        s.x = a.x
        s.z = a.z + 0.763
        s.yaw = -0.306
        s.pitch = 0.079
        s.mode = 'sit'
        stop()
        break
    }
  }
  function fits(x, z) {
    if (s.region) return regionalFits(s, x, z)
    if (z >= 47.345 && (atAoba(x, z) || onAobaPath(x, z))) return aobaFits(x, z)
    if (x < -43.24 || x > 43.28 || z < -39.876 || (z > 47.345 && !inHillWalk(x, z))) return false
    if (x > -31.336 && x < -22.679 && !bridges.some((b) => Math.abs(z - b) < 1.637)) return false
    for (const a of obstacles)
      if (Math.abs(x - a.x) < a.w + 0.231 && Math.abs(z - a.z) < a.d + 0.231) return false
    if (Math.abs(x - railX) < 1.689 && Math.abs(z - rail.z) < 10.706) return false
    return true
  }
  function move(dx, dz) {
    if (fits(s.x + dx, s.z)) s.x += dx
    if (fits(s.x, s.z + dz)) s.z += dz
  }
  function runTrain(dt) {
    if (!s.started && s.t < 9) return
    rail.timer -= dt
    const before = rail.doors
    rail.doors = clamp(rail.doors + (!rail.travel && rail.timer > 0.64 ? dt * 1.68 : -dt * 2.1), 0, 1)
    if (
      before === 1 &&
      rail.doors < 1 &&
      (s.mode === 'ride' || Math.hypot(s.x - railX, s.z - rail.z) < 9)
    )
      audio.cue('doors')
    if (rail.travel) {
      const u = clamp(1 - rail.timer / rail.duration, 0, 1)
      rail.z = mix(stops[rail.i], stops[rail.i + rail.dir], u * u * (3 - 2 * u))
      if (rail.timer <= 0) {
        rail.i += rail.dir
        rail.z = stops[rail.i]
        rail.travel = false
        rail.timer = rail.i === 1 ? 13 : 6.5
        if (rail.i !== 1) rail.dir = rail.i === 0 ? 1 : -1
        if (s.mode === 'ride') {
          if (rail.i === s.trip.to) leave(true)
          else {
            rail.timer = 4.4
            audio.cue('arrive')
            note('停靠 ' + destinations[rail.i] + ' · 下一站 ' + destinations[s.trip.to])
          }
        } else if (s.waiting === rail.i) board()
        else if (s.waiting >= 0) {
          rail.dir = Math.sign(s.waiting - rail.i)
          rail.timer = 0.64
        }
      }
    } else if (rail.timer <= 0) {
      rail.travel = true
      rail.doors = 0
      rail.duration = rail.timer =
        duration(rail.i, rail.i + rail.dir) * (s.mode === 'ride' && s.trip.scenic ? 1.85 : 1)
    }
    if (s.mode === 'ride') {
      s.x = railX + s.seat * 0.826
      s.z = rail.z + s.aisle
      s.near = null
    } else if (Math.abs(s.x - railX) < 1.695 && Math.abs(s.z - rail.z) < 10.756) {
      s.x = railX + (s.x < railX ? -1.729 : 1.729)
    }
  }
  const pressed = (k) => (keys.has(k) ? 1 : 0)
  function tick(dt) {
    if ((s.panel && s.panel !== 'climate') || document.hidden) return
    s.t += dt
    if (s.item?.kind === 'eat' && s.t - s.item.since > 1.54)
      handItem(s, s.item.id >= 9 && s.pocket.sips ? s.item.id : -1)
    const previousMinute = s.minute
    tickClimate(s, dt)
    if (!s.region && !s.express && previousMinute < 1020 && s.minute >= 1020) {
      audio.cue('schoolBell')
      if (s.room?.kind === 'school') note('五点了 · 河对岸也能听到放学铃')
    }
    if (s.express) express.tick(dt)
    else if (!s.region) runTrain(dt)
    if (!s.region && !s.express) {
      updateCats(s, dt)
      life.tick(s, dt)
    }
    let x = pressed('KeyD') - pressed('KeyA') + stick.x,
      z = pressed('KeyW') - pressed('KeyS') + pressed('ArrowUp') - pressed('ArrowDown') - stick.y
    if (
      x ||
      z ||
      pressed('KeyR') ||
      pressed('KeyC') ||
      pressed('ArrowLeft') ||
      pressed('ArrowRight') ||
      s.photo
    )
      s.petView = null
    s.yaw += (pressed('ArrowLeft') - pressed('ArrowRight')) * dt * 1.806
    s.pitch = clamp(s.pitch + (pressed('KeyR') - pressed('KeyC')) * dt * 1.234, -1.432, 1.432)
    if (
      s.express &&
      (x || z || pressed('ArrowLeft') || pressed('ArrowRight') || pressed('KeyR') || pressed('KeyC'))
    ) {
      s.express.auto = false
      if (x || z) s.express.view = 0
    }
    if (s.mode === 'ride' && !s.seat && !s.express?.view) {
      const dz = clamp(-x * sin(s.yaw) - z * cos(s.yaw), -1, 1)
      const next = clamp(s.aisle + dz * dt * 1.72, -4.12, 4.12)
      s.speed = Math.abs(next - s.aisle) / dt
      s.stepX = ((next - s.aisle) * -sin(s.yaw)) / (dt * 2)
      s.stepZ = ((next - s.aisle) * cos(s.yaw)) / (dt * 2)
      s.aisle = next
      s.z = rail.z + next
      s.stride += dt * s.speed * 4
      s.bob += dt * s.speed * 4
    } else if (s.mode === 'ride') s.speed = s.stepX = s.stepZ = 0
    if (s.mode === 'walk') {
      const speed =
        (pressed('ShiftLeft') || pressed('ShiftRight') || Math.hypot(stick.x, stick.y) > 0.91
          ? 5.77
          : 3.32) / Math.max(1, Math.hypot(x, z))
      const h = 1 - Math.exp(-dt * 17)
      s.vx = mix(s.vx, (x * cos(s.yaw) - z * sin(s.yaw)) * speed, h)
      s.vz = mix(s.vz, (-x * sin(s.yaw) - z * cos(s.yaw)) * speed, h)
      const ox = s.x,
        oz = s.z
      move(s.vx * dt, s.vz * dt)
      s.speed = Math.hypot(s.x - ox, s.z - oz) / dt
      // Local travel after collision resolution, so feet settle against a wall.
      const dx = (s.x - ox) / dt,
        dz = (s.z - oz) / dt
      const scale = 1 / Math.max(3.32, s.speed)
      const response = 1 - Math.exp(-dt * 15)
      s.stepX = mix(s.stepX, (dx * cos(s.yaw) - dz * sin(s.yaw)) * scale, response)
      s.stepZ = mix(s.stepZ, (dz * cos(s.yaw) + dx * sin(s.yaw)) * scale, response)
      s.stride += (Math.PI * dt * s.speed) / (s.speed > 4 ? 1.69 : 1.47)
      if (s.speed > 0.05) {
        s.moved = s.started = true
        s.bob += dt * s.speed * 2.812
      }
      if (s.region) {
        const here = venueAt(s.region, s.x, localZ(s))
        if (here !== s.terminalVenue) {
          s.townAction = ''
          if (here) note(here.name, 1.5)
        }
        s.terminalVenue = here
        s.near = here ? { id: 'town-venue', name: here.name + ' · 查看' } : regionalPrompt(s)
      } else {
        const inside = s.x < -4.17 && s.x > -13.81 && s.z < 6.84 && s.z > -0.09
        if (inside && !s.inside) audio.cue('shop')
        if (!inside && s.inside && clearCart(s)) note('未结账的商品已放回货架')
        s.inside = inside
        const room = roomAt(s.x, s.z)
        if (room && room !== s.room) {
          audio.cue('shop')
          if (room.kind === 'post' && moveCard(s.pocket, 'sent', 'replied')) {
            savePocket(s)
            note('柜台上有一封给你的回信。', 3)
          } else note(room.name + ' · ' + room.tip, 2.2)
        }
        s.room = room || null
        if (s.waiting >= 0 && (s.x < 7.6 || s.x > 11.6 || Math.abs(s.z - stops[s.waiting]) > 7.35)) {
          clearTrip()
          note('已离开站台')
        }
        let best = 1,
          near = null
        for (let a of interactions) {
          const dis = Math.hypot(s.x - a.x, s.z - a.z) / a.r
          if (a.id.startsWith('rail') && (s.x < 7.68 || s.x > 11.3 || Math.abs(s.z - a.z) > 7.1))
            continue
          if (dis < best) {
            best = dis
            near = a
          }
        }
        s.near = room ? roomPrompt(s) : shelf(s, life.prompt(s, near))
        if (s.seawall) {
          if (s.near?.id === 'seawall') s.near = { ...s.near, name: '收起海堤旧画' }
          else s.seawall = false
        }
        const beat = hillStep(s, hillTile(s.x, s.z))
        if (beat) {
          audio.cue('key' + beat.note)
          if (beat.complete) {
            s.pocket.hillTune = true
            savePocket(s)
            audio.cue('schoolBell')
            note('沿着砖走，居然是放学曲。', 3.2)
          } else if (s.hillSequence === 1) note('听到了吗？顺着四块彩砖绕一圈。', 2.2)
        }
        if (s.near?.id === 'checkout' && s.toast === s.tillHint) s.until = 0
        let dist = Infinity
        for (let [i, p] of sights.entries()) {
          const d = Math.hypot(s.x - p.x, s.z - p.z)
          if (d < dist) {
            dist = d
            s.zone = i
          }
          if (d < [4.62, 4.94, 3.76, 4.172, 4.94, 5][i]) visit(i)
        }
        if (inside) visit(1)
        if (s.x > 30 && s.z > -13 && s.z < 9) visit(4)
        if (s.z < -34) visit(5)
        if (s.x < -22.21 && s.x > -31.68) visit(3)
        if (near?.id.startsWith('rail')) visit(2)
        if (inShop(s.x,s.z)) {
          if (!s.inAobaShop) {
            audio.cue('shop')
            note('青叶共同卖店 · 左边新茶，右边焙茶。走到茶盘前试泡。', 3)
          }
          s.near = teaPrompt(s)
          s.inAobaShop = true
        } else {
          s.inAobaShop = false
          finishTea()
        }
        if (Math.hypot(s.x + 15.4, s.z - 110.55) < 1.4) s.near = { id: 'aoba-note', name: '读共同卖店的小黑板' }
      }
    }
    const head =
      s.mode === 'ride'
        ? s.seat
          ? 1.576
          : 1.902
        : s.mode === 'sit'
          ? s.room?.kind === 'home'
            ? 0.98
            : 1.236
          : (s.region ? ground(s, s.x, s.z) : heightAt(s.x, s.z)) + (s.room ? 1.64 : 1.59)
    let crouch = 0
    if (s.petView) {
      const c = s.petView,
        t = s.t - s.petTime
      const u = clamp(Math.min(t / 0.47, (2.53 - t) / 0.54), 0, 1)
      const weight = u * u * (3 - 2 * u)
      crouch = 0.604 * weight
      c.amount = weight
      s.yaw = c.yaw + weight * c.pan
      s.pitch = mix(c.pitch, -Math.atan2(1.093 - crouch, Math.max(c.d - c.lean - 0.094, 0.21)), weight)
      if (t >= 2.53) s.petView = null
    }
    s.lean = s.petView ? s.petView.lean * s.petView.amount : s.lean * Math.exp(-dt * 20)
    if (s.lean < 0.001 || !fits(s.x - sin(s.yaw) * s.lean, s.z - cos(s.yaw) * s.lean)) s.lean = 0
    s.eye = mix(s.eye, head - crouch, 1 - Math.exp(-dt * 19))
    updateShelter(s)
    const target = s.parasol && !s.shelter ? 1 : 0
    s.lift =
      s.quietMotion || s.mode === 'ride' ? target : s.lift + clamp(target - s.lift, -dt * 2.45, dt * 2.1)
  }
  let save = () => {}
  function command(id) {
    if (id === 'trail-guide' && !s.express && s.mode === 'walk') return panel('trail-guide')
    if (id.startsWith('town-')) {
      const action = id.slice(5)
      if (s.panel !== 'town-venue' || !s.terminalVenue) return
      if (!venueSheet(s.terminalVenue, '', s).buttons.some(([key]) => key === action)) return
      s.townAction = action
      if (action === 'gate' || action === 'mill') s.millGate = !s.millGate
      if (action === 'rice') s.townRice = true
      audio.cue(
        action === 'bell' || action === 'windbell'
          ? 'harbor-bell'
          : action === 'school'
            ? 'school-bell'
            : 'pick',
      )
      return
    }
    if (id.startsWith('visit-')) return venue(id.slice(6))
    if (id === 'coffee') {
      panel()
      coffee(s, note)
      return
    }
    if (id === 'excursion') {
      warp(2)
      s.near = { id: 'rail1', name: '乘坐樱川电车' }
      s.destination = 0
      panel('pass')
      return
    }
    if (id === 'express3' || id === 'express4' || id === 'quick-ride') {
      const line = Number(id.at(-1))
      if (s.region) return express.start(line)
      const from = platform(s)
      if (s.panel !== 'pass' || from < 0 || s.waiting >= 0) return
      panel()
      requestTrain(from, id === 'quick-ride' ? undefined : line)
      return
    }
    if (id === 'guided' && s.express) {
      panel()
      s.express.auto = true
      return
    }
    if (id === 'railmap') return panel('railmap')
    if (id === 'fast-arrive' && s.express) {
      panel()
      return express.finish()
    }
    if (id === 'platform' && s.region && !s.express) {
      panel()
      s.x = 9.14
      s.z = stationZ(s.region) + 2.2
      s.yaw = 0.52
      s.pitch = 0
      s.terminalVenue = null
      s.near = regionalPrompt(s)
      return
    }
    if (id === 'map' && (s.region || s.express)) return panel('railmap')
    if (id === 'secondary') return secondary()
    if (id === 'depart' || id.startsWith('dest-')) {
      const from = platform(s)
      const to = id === 'depart' ? s.destination : Number(id.slice(5))
      if (
        s.panel === 'pass' &&
        from >= 0 &&
        to < 3 &&
        destinations[to] &&
        to !== from &&
        s.waiting < 0
      ) {
        if (id === 'depart') {
          panel()
          requestTrain(from, to)
        } else s.destination = to
      }
      return
    }
    if (shop.transact(id)) return
    if (id.startsWith('sky-')) {
      forecast(s, id.slice(4))
      return
    }
    if (id.startsWith('pace-')) {
      s.pace = Number(id.slice(5))
      return
    }
    if (id.startsWith('hour-')) {
      setMinute(s, Number(id.slice(5)))
      return
    }
    if (id === 'rainWalk') {
      setMinute(s, 1090)
      forecast(s, 'rain')
      s.parasol = true
      panel()
      return
    }
    if (id === 'umbrella') {
      s.parasol = !s.parasol
      return
    }
    if (id === 'reflect') {
      s.reflections = { auto: 'on', on: 'off', off: 'auto' }[s.reflections]
      return
    }
    if (id === 'mute') {
      audio.toggle()
      return
    }
    if (id === 'time') {
      setTime()
      return
    }
    if (id === 'full') {
      fullscreen()
      return
    }
    if (id === 'quality') {
      s.low = !s.low
      window.dispatchEvent(new Event('resize'))
      return
    }
    if (id === 'motion') {
      s.quietMotion = !s.quietMotion
      return
    }
    if (id === 'photo') {
      snapMode()
      return
    }
    if (id === 'save') {
      save()
      return
    }
    if (id === 'zoom') {
      s.fov = s.fov === 62 ? 39 : s.fov === 39 ? 24 : 62
      return
    }
    if (id === 'act') {
      interact()
      return
    }
    if (id === 'home') {
      if (s.express) express.finish(false)
      warp(0)
      return
    }
    panel(id === 'close' ? '' : id)
  }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const k = e.code
    if (k === 'Escape') {
      if (s.photo) snapMode()
      else if (s.panel) panel()
      else if (s.hidden) s.hidden = false
      else if (!s.locked) panel('help')
      return
    }
    if (
      s.panel === 'climate' &&
      e.target.matches?.('input,button') &&
      (k.startsWith('Arrow') || k === 'Space' || k === 'Enter')
    )
      return
    if (k === 'Space' || k.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    if (k === 'KeyM') {
      command('map')
      return
    }
    if (k === 'KeyF') {
      fullscreen()
      return
    }
    if (k === 'KeyB') {
      panel('climate')
      return
    }
    if (k === 'KeyI' && !s.photo) {
      panel('pocket')
      return
    }
    if (k === 'KeyQ') {
      if (['pass', 'shop', 'venue', 'railmap', 'town-venue'].includes(s.panel)) panel()
      else secondary()
      return
    }
    if (s.panel === 'venue' && s.room?.kind === 'arcade' && ['KeyE', 'Space', 'Enter'].includes(k)) {
      e.preventDefault()
      return venue('brake')
    }
    if (s.panel === 'venue' && s.room?.kind === 'school' && /^Digit[1-4]$/.test(k))
      return venue('note' + k.at(-1))
    if (s.panel === 'pass') {
      if (k === 'Digit4' || k === 'Digit5') return command('express' + (Number(k.at(-1)) - 1))
      if (/^Digit[123]$/.test(k)) command('dest-' + (Number(k.slice(-1)) - 1))
      if (k === 'KeyE' || k === 'Enter') {
        command('depart')
        return
      }
    } else if (s.panel === 'shop' && /^Digit[1-8]$/.test(k)) command('plus-' + (Number(k.slice(-1)) - 1))
    else if (s.panel === 'shop' && k === 'KeyE') {
      command('till')
      return
    } else if (s.panel === 'checkout' && k === 'KeyE')
      command(s.pocket.yen < total(s.cart) ? 'loadcard' : 'pay')
    if (s.panel) return
    if (k === 'KeyU') {
      command('umbrella')
      return
    }
    if (k === 'KeyY') {
      const next = { sun: 'rain', rain: 'storm', storm: 'clearing', clearing: 'sun' }[s.skyMode]
      forecast(s, next)
      note(weatherNames[next], 1.5)
      return
    }
    if (k === 'KeyH') {
      s.hidden = !s.hidden
      return
    }
    if (k === 'KeyE') interact()
    if (k === 'KeyT') setTime()
    if (k === 'KeyP') snapMode()
    if (k === 'KeyV') audio.toggle()
    if (k === 'Space' || k === 'Enter') {
      if (s.photo) save()
      else interact()
    }
    keys.add(k)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', stop)
  document.addEventListener('visibilitychange', stop)
  let look = null,
    drag = 0,
    pad = null,
    px = 0,
    py = 0
  function turn(dx, dy, sens) {
    if (dx || dy) s.petView = null
    if (s.express && (dx || dy)) s.express.auto = false
    let k = sens * (s.photo ? s.fov / 62 : 1)
    s.yaw -= dx * k
    s.pitch = clamp(s.pitch - dy * k, -1.432, 1.432)
  }
  screen.addEventListener('pointerdown', (e) => {
    if (s.locked || s.panel || e.button !== 0) return
    screen.setPointerCapture(e.pointerId)
    look = e.pointerId
    drag = 0
    px = e.clientX
    py = e.clientY
  })
  screen.addEventListener('pointermove', (e) => {
    if (s.panel) return
    if (s.locked) {
      turn(e.movementX, e.movementY, 0.00225)
      return
    }
    if (e.pointerId !== look) return
    const dx = e.clientX - px,
      dy = e.clientY - py
    px = e.clientX
    py = e.clientY
    drag += Math.abs(dx) + Math.abs(dy)
    turn(dx, dy, e.pointerType === 'touch' ? 0.0054 : 0.0041)
  })
  screen.addEventListener('pointerup', (e) => {
    if (e.pointerId !== look) return
    look = null
    if (e.pointerType === 'mouse' && drag < 4 && !s.photo && screen.requestPointerLock) {
      try {
        screen.requestPointerLock()?.catch(() => {})
      } catch {}
    }
  })
  screen.addEventListener('pointercancel', () => (look = null))
  document.addEventListener('pointerlockchange', () => {
    s.locked = document.pointerLockElement === screen
    look = null
  })
  screen.addEventListener(
    'wheel',
    (e) => {
      if (s.photo) s.fov = clamp(s.fov + Math.sign(e.deltaY) * 4, 20, 75)
    },
    { passive: true },
  )
  const base = $('stick')
  function joystick(e) {
    const b = base.getBoundingClientRect()
    const x = e.clientX - b.left - b.width * 0.5,
      y = e.clientY - b.top - b.height * 0.5,
      r = b.width * 0.343
    const d = Math.max(Math.hypot(x, y), r)
    stick.x = x / d
    stick.y = y / d
    $('thumb').style.transform = 'translate(' + stick.x * r + 'px,' + stick.y * r + 'px)'
  }
  base.addEventListener('pointerdown', (e) => {
    pad = e.pointerId
    base.setPointerCapture(pad)
    joystick(e)
  })
  base.addEventListener('pointermove', (e) => {
    if (pad === e.pointerId) joystick(e)
  })
  base.addEventListener('lostpointercapture', () => {
    pad = null
    stop()
  })
  return { s, tick, warp, command, note, setSave: (fn) => (save = fn) }
}
export function describe(s, renderer) {
  return JSON.stringify({
    mode: s.panel || (s.photo ? 'photo' : s.mode),
    coordinates: 'm, +x east, -z north, yaw 0 north, positive yaw left in radians',
    player: [s.x, s.eye, s.z].map((x) => +x.toFixed(2)),
    speed: +s.speed.toFixed(2),
    body: s.body,
    shopping: {
      basket: s.cart,
      amount: total(s.cart),
      quantity: count(s.cart),
      atTill: atTill(s),
      held: s.item,
      ...s.pocket,
    },
    journey: {
      ...s.trip,
      seat: s.seat,
      aisle: s.aisle,
      selected: s.panel === 'pass' ? s.destination : undefined,
    },
    yaw: +(s.yaw % TAU).toFixed(3),
    pitch: +s.pitch.toFixed(3),
    stamps: s.stamps,
    inside: s.inside,
    region: s.region,
    express: s.express ? { ...s.express, landmark: stage(s.express.line, s.express.d) } : null,
    tea: s.tea ? { kind: teas[s.tea.side], ready: s.t - s.tea.start >= 2.4 } : null,
    area: s.region ? destinations[s.region] : inShop(s.x, s.z) ? aobaShop.name : atAoba(s.x, s.z) ? '青叶村' : s.room?.name || sights[s.zone].name,
    terminalVenue: s.terminalVenue?.name,
    local: s.region ? [s.x, localZ(s)].map((x) => +x.toFixed(2)) : undefined,
    room: s.room?.name,
    hill:
      s.z >= 47.28 && !s.region && !s.express ? { tile: s.hillTile, played: s.hillSequence } : undefined,
    open: s.room?.open,
    lan: s.networkState,
    sky: s.target,
    climate: climateState(s),
    audio: audio.enabled,
    locked: s.locked,
    hidden: s.hidden,
    seawall: !!s.seawall,
    fov: s.fov,
    tram: {
      ...s.rail,
      z: +s.rail.z.toFixed(2),
      timer: +s.rail.timer.toFixed(1),
      waiting: s.waiting,
    },
    near: s.near?.id,
    doorOpen: +(s.door || 0).toFixed(2),
    cat: s.catState,
    cats: catPositions(),
    residents: s.life.describe(s),
    message: s.until > s.t ? s.toast : '',
    nearby: interactions
      .filter((a) => Math.hypot(s.x - a.x, s.z - a.z) < 13)
      .map((a) => [a.id, +a.x.toFixed(1), +a.z.toFixed(1)]),
    render: { ...renderer.info.render, frame: s.frame, quality: s.low ? 'fast' : 'fine' },
  })
}
