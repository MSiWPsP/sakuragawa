import * as T from 'three'
import { canvas, texture, lettering, TAU } from './kit.js'
import { resident } from './people.js'
import { heightAt } from './places.js'
import { roomAt } from './visits.js'
import { angle } from './puppet.js'
import { ground, stationZ, localZ } from './express.js'

const names = ['小樱', '青叶', '晴空', '枫叶', '千草', '琥珀', '白桃', '藤花']
const colors = ['#c65372', '#18776e', '#4771aa', '#ae512e', '#608331', '#ac773a', '#cf6560', '#805b99']

function companion(slot) {
  const coat = colors[slot]
  const actor = resident({
    offset: slot,
    size: 1,
    style: slot % 2 ? 'short' : 'bun',
    specs: slot % 3 === 2,
    coat,
    pants: '#353549',
    hair: slot % 2 ? '#32263a' : '#543634',
    skin: '#ffcfac',
    trim: '#ffecd8',
    rainColor: coat,
    iris: '#543637',
  })
  const badges = [names[slot], names[slot] + ' · 你好呀'].map((text) =>
    texture(
      canvas(320, 80, (c) => {
        const w = text.length > 2 ? 300 : 150
        c.fillStyle = coat
        c.beginPath()
        c.roundRect(160 - w / 2, 4, w, 72, 36)
        c.fill()
        c.strokeStyle = '#fff5e8'
        c.lineWidth = 4
        c.stroke()
        lettering(c, text, 160, 40, 38, '#fff', 650)
      }),
    ),
  )
  const tag = new T.Sprite(
    new T.SpriteMaterial({ map: badges[0], transparent: true, depthWrite: false, toneMapped: false }),
  )
  tag.scale.set(1.12, 0.28, 1)
  actor.body.add(tag)
  return { ...actor, badges, tag, f: { phase: 0, talk: -1, since: -10 }, last: -10 }
}
export function multiplayer({ s, note }) {
  if (!document.querySelector('meta[name="sakura-lan"]')) return () => {}
  const code = location.hash.slice(1)
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
  const chip = document.getElementById('network'),
    friends = document.getElementById('friends')
  const actors = new Map()
  let joined = false,
    waving = false,
    active = true,
    timer,
    waiting = false
  function display(label, peers = [], slot = null) {
    s.visitors = peers
      .filter((p) => p.region === s.region && !p.service && p.mode !== 'ride')
      .map((p) => ({ ...p, z: p.z + (s.region ? stationZ(s.region) : 0) }))
    s.networkState = { slot, peers, label }
    chip.hidden = false
    chip.textContent = label
    chip.disabled = slot === null
    const dots = peers
      .filter((p) => p.region === s.region && !p.service)
      .map(
        (p) => `<g transform="translate(${p.x} ${p.z})">
   <circle r="1.65" fill="${colors[p.slot]}" stroke="white" stroke-width=".5"/>
   <text y="-2.5" text-anchor="middle" font-weight="bold" font-size="3" stroke="#fffdf5" stroke-width=".85" paint-order="stroke" fill="#253452">${names[p.slot]}${p.mode === 'ride' ? ' · 乘车中' : p.wave ? ' · 你好' : ''}</text></g>`,
      )
      .join('')
    friends.innerHTML = s.region ? '' : dots
    const away = document.getElementById('awayFriends')
    if (away) away.innerHTML = dots
  }
  function greet() {
    if (chip.disabled || s.panel || s.photo) return
    waving = true
    note('向同行的朋友挥了挥手', 1.8)
  }
  chip.onclick = greet
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyG' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) greet()
  })
  const send = (data, options) =>
    fetch('/walk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, code, ...data }),
      ...options,
    })
  async function update() {
    if (!active || waiting) return
    waiting = true
    const wave = waving
    const ride = s.express
    let delay = 105
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 3500)
    try {
      const res = await send(
        {
          x: ride ? 5.73 + s.seat * 0.9 : s.x,
          z: ride
            ? ride.view
              ? (s.networkState.slot - 3.5) * 0.83
              : s.aisle
            : s.region
              ? localZ(s)
              : s.z,
          region: s.region,
          origin: ride ? s.trip.from : 1,
          service: ride ? ride.line * (ride.back ? -1 : 1) : 0,
          seated: !!s.seat,
          yaw: s.yaw % TAU,
          mode: s.mode,
          speed: s.panel ? 0 : Math.min(s.speed, 7),
          shade: s.lift > 0.6,
          wave,
        },
        { signal: controller.signal },
      )
      if (!active) return
      if (res.status === 403) {
        display('请打开完整邀请链接')
        active = false
        return
      }
      if (res.status === 409) {
        display('房间已满 · 等待空位')
        delay = 2000
        return
      }
      if (!res.ok) throw Error()
      const { peers, slot, run, elapsed } = await res.json()
      if (ride && ride === s.express) {
        ride.run = run
        ride.event = run % 3
        if (elapsed > ride.elapsed + 0.15) ride.elapsed = elapsed
      }
      if (!joined && !s.started && !s.moved && slot) {
        s.x += slot % 2 ? 1.25 : 0
        s.z -= Math.floor(slot / 2) * 1.2
      }
      joined = true
      if (wave) waving = false
      display(`${names[slot]} · ${peers.length + 1}/8　挥手 G`, peers, slot)
    } catch {
      display('正在重新连接…')
      delay = 1200
    } finally {
      waiting = false
      clearTimeout(timeout)
      if (active) timer = setTimeout(update, delay)
    }
  }
  if (!/^[a-f0-9]{32}$/.test(code)) {
    display('请打开完整邀请链接')
    return () => {}
  }
  window.addEventListener('pagehide', () => {
    active = false
    clearTimeout(timer)
    send({ leave: true }, { keepalive: true }).catch(() => {})
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      active = true
      update()
    }
  })
  display('正在加入小镇…')
  const invitation = document.getElementById('invitation')
  invitation.hidden = false
  const link = invitation.querySelector('input')
  link.value = location.href
  link.onclick = () => link.select()
  update()
  return () => {
    for (const a of actors.values()) a.body.visible = false
    const ride = s.express
    if (s.mode === 'ride' && !ride) return
    const visible = ride
      ? s.networkState.peers
          .filter(
            (p) => ride.run && p.run === ride.run && p.service === ride.line * (ride.back ? -1 : 1),
          )
          .map((p) => ({ ...p, z: s.rail.z + p.z }))
      : s.visitors
    for (const p of visible) {
      const distance = Math.hypot(p.x - s.x, p.z - s.z)
      if (distance > 40 || distance < 0.55) continue
      if (!actors.has(p.slot)) actors.set(p.slot, companion(p.slot))
      const a = actors.get(p.slot),
        f = a.f
      const dt = s.t - a.last
      a.last = s.t
      const snap = dt > 0.55 || Math.hypot(p.x - f.x, p.z - f.z) > 3
      const u = snap ? 1 : 1 - Math.exp(-dt * 14)
      f.x = snap ? p.x : f.x + (p.x - f.x) * u
      f.z = snap || ride ? p.z : f.z + (p.z - f.z) * u
      f.yaw = snap ? p.yaw + Math.PI : f.yaw + angle(p.yaw + Math.PI - f.yaw) * u
      const room = roomAt(f.x, f.z)
      f.y = ride
        ? 0.484
        : s.region
          ? ground(s, f.x, f.z)
          : heightAt(f.x, f.z) +
            (room?.kind === 'home' ? (p.mode === 'sit' ? -0.14 : 0.11) : room ? 0.05 : 0)
      f.walk = Math.min(1, p.speed / 3)
      f.phase += Math.min(dt, 0.2) * p.speed * 2.14
      f.sitting = p.mode === 'sit' || (ride && p.seated)
      f.canopy = p.shade ? 1 : 0
      if (p.wave && !f.waving) f.since = s.t
      f.waving = p.wave
      f.talk = p.wave ? s.t + 0.4 : -1
      a.body.visible = true
      a.pose(f, s)
      a.tag.visible = !s.photo && !s.hidden
      a.tag.material.map = a.badges[Number(p.wave)]
      a.tag.position.y = f.sitting ? 1.57 : p.shade ? 2.57 : 1.97
      const scale = Math.max(1, distance * 0.17)
      a.tag.scale.set(1.12 * scale, 0.28 * scale, 1)
    }
  }
}
