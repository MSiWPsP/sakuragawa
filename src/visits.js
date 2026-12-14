import { handItem, savePocket } from './journey.js'
import { restoreDiary, townName, townVenues, townAction } from './town-days.js'
import { audio } from './sound.js'
import { takeCard, moveCard } from './postcards.js'

export const rooms = [
  [-10.286, 18, 'cafe', '木漏日咖啡', '木もれび珈琲', '点杯拿铁，坐在窗边'],
  [16.89, -23, 'florist', '海风花店', '海風生花店', '挑一束花带回家'],
  [-10.286, 26, 'home', '樱坂小宅', '桜坂の家', '榻榻米和茶具'],
  [35.371, 21, 'cafe', '月见茶房', '月見茶房', '尝一杯抹茶牛奶'],
  [35.371, 30, 'florist', '日和花坊', '花の日和', '挑一束花带回家'],
  [16.89, -9, 'home', '青叶町屋', '青葉の家', '听音乐，布置鲜花'],
  [16.89, 21, 'post', '樱川邮局', '桜川郵便局', '拿一张免费的明信片，坐车去拍照'],
  [-10.286, -23, 'books', '汐风旧书店', '汐風古書店', '翻翻夹着旧浴券和车票的书'],
  [-10.286, -32, 'bath', '海岸汤', '海岸湯', '在足汤边坐下，擦开雾窗'],
  [16.89, 39, 'arcade', '花见坂游戏厅', '花見坂遊戯場', '一键刹车，挑战精准停站'],
  [-39, 18, 'school', '樱川小学校', '桜川小学校', '照着黑板弹放学曲'],
].map(([cx, z, kind, name, jp, tip], id) => ({
  cx,
  z,
  kind,
  name,
  jp,
  tip,
  id,
  alt: id >= 3,
  icon:
    townVenues[kind]?.icon ??
    (kind === 'cafe' ? 'cup' : kind === 'home' ? 'home' : kind === 'post' ? 'camera' : 'flower'),
}))
export function roomAt(x, z) {
  return rooms.find((r) => Math.abs(r.cx - x) < r.d / 2 && Math.abs(z - r.z) < r.w / 2)
}
export function roomName(s) {
  if (townVenues[s.room?.kind]) return townName(s)
  if (s.room?.kind === 'post') return '明信片柜台'
  if (s.room?.kind === 'florist') return '搭配花束'
  if (s.room?.kind === 'cafe') return '查看菜单'
  return s.room ? '布置鲜花' : ''
}
export const blossoms = ['樱粉蔷薇', '金色雏菊', '紫阳花']
export const drinks = ['春日拿铁', '抹茶牛奶']
export function hasFlowers(p) {
  return Number.isInteger(p.flowers) && !!blossoms[p.flowers]
}
export function roomPrompt(s) {
  const r = s.room,
    z = (s.x - r.cx) * Math.sin(r.yaw)
  if (townVenues[r.kind]) return { id: 'visit-town', name: townVenues[r.kind].label }
  if (r.kind === 'post')
    return z < -0.64
      ? { id: 'visit-darkroom', name: '暗房 · 冲印明信片' }
      : { id: 'visit-post', name: '邮局 · 明信片柜台' }
  if (r.kind === 'florist' || (r.kind === 'cafe' && z < -0.25))
    return { id: 'visit-menu', name: roomName(s) }
  if (r.kind === 'home' && z < -0.5) return { id: 'visit-music', name: '播放八音盒' }
  return { id: 'visit-stool', name: r.kind === 'home' ? '坐上榻榻米' : '坐在窗边' }
}
export function visitActions(s, panel, note, stop) {
  restoreDiary(s.pocket)
  function choose(op) {
    const r = s.room,
      p = s.pocket
    if (op === 'bouquet' && hasFlowers(p)) {
      panel()
      handItem(s, 11 + p.flowers)
      return
    }
    if (!r) return
    if (townVenues[r.kind]) {
      if (op === 'menu' && s.mode === 'walk') op = 'stool'
      else return townAction(s, op, panel)
    }
    if (r.kind === 'post') {
      if (op === 'post' || op === 'darkroom' || op === 'menu') return panel('venue')
      if (s.panel !== 'venue') return
      if (op === 'blank' && takeCard(p)) {
        savePocket(s)
        audio.cue('pick')
        note('空白明信片已放入随身包')
      } else if (
        op === 'print' &&
        s.near?.id === 'visit-darkroom' &&
        moveCard(p, 'exposed', 'printed')
      ) {
        savePocket(s)
        audio.cue('stamp')
        note('照片显影了。把明信片投进屋外的红邮筒吧。')
      }
      return
    }
    if (op === 'chat') {
      r.served = s.t
      note(
        r.kind === 'cafe'
          ? '店主说，今天的抹茶和樱花很配。'
          : r.alt
            ? '店主说，雨天的紫阳花最漂亮。'
            : '店主说，雏菊放在榻榻米旁很衬阳光。',
      )
      return
    }
    if (op === 'menu') {
      panel('venue')
      return
    }
    if (op === 'stool') {
      const distance = (a) => Math.hypot(s.x - a.x, s.z - a.z)
      const opposite = (a) =>
        s.visitors?.some(
          (p) => p.mode === 'sit' && Math.abs(p.x - a.x) < 0.1 && Math.abs(p.z + a.z - 2 * r.z) < 0.1,
        )
      const seat = r.seats
        .filter((a) => !s.visitors?.some((p) => Math.hypot(p.x - a.x, p.z - a.z) < 0.6))
        .sort((a, b) => Number(!!opposite(b)) - Number(!!opposite(a)) || distance(a) - distance(b))[0]
      if (!seat) return note('这里坐满了，稍等一下吧。')
      stop()
      s.sea = [s.x, s.z, s.yaw, s.pitch]
      s.mode = 'sit'
      s.x = seat.x
      s.z = seat.z
      s.yaw = seat.yaw
      s.pitch = -0.258
      audio.cue('pick')
      return
    }
    if (op === 'music') {
      if (!audio.enabled) audio.toggle()
      const n = (s.track || 0) % 2
      s.track = n + 1
      audio.cue(n ? 'stars' : 'spring')
      note(['春の風 · 八音盒', '星の夜 · 八音盒'][n])
      return
    }
    if (s.panel !== 'venue') return
    if (r.kind === 'cafe' && ['latte', 'matcha'].includes(op)) {
      const index = +(op === 'matcha')
      if (p.yen < 280 || p.sips > 0) return
      p.yen -= 280
      p.coffee = index
      p.sips = 3
      handItem(s, 9 + index)
      note(drinks[index] + ' · 已扣 ¥280，按 Q 喝一口')
    } else if (r.kind === 'florist' && /^flowers[012]$/.test(op)) {
      const index = Number(op.slice(-1))
      if (!hasFlowers(p)) {
        if (p.yen < 360) return
        p.yen -= 360
      }
      p.flowers = index
      handItem(s, 11 + index)
      note(blossoms[index] + ' · 可以带到民宅插进花瓶')
    } else if (op === 'vase' && r.kind === 'home') {
      const last = p['vase' + r.id]
      p['vase' + r.id] = hasFlowers(p) ? p.flowers : null
      p.flowers = last ?? null
      handItem(s, hasFlowers(p) ? 11 + p.flowers : -1)
      note(p['vase' + r.id] != null ? '花已插好，回家时还能看到。' : '收好了花束')
    } else return
    r.served = s.t
    savePocket(s)
    audio.cue(r.kind === 'home' ? 'stamp' : 'cash')
    panel()
  }
  return choose
}
export function coffeeInHand(s) {
  return s.pocket.sips > 0 && s.item?.id === 9 + s.pocket.coffee && s.item.kind === 'hold'
}
export function coffee(s, note) {
  const p = s.pocket
  if (!Number.isInteger(p.coffee) || !drinks[p.coffee] || !(p.sips > 0)) return
  const id = 9 + p.coffee
  if (!coffeeInHand(s)) {
    handItem(s, id)
    note('按 Q 喝一口')
    return
  }
  p.sips--
  handItem(s, id, 'eat')
  savePocket(s)
  audio.cue('sip')
  note(p.sips ? '还剩 ' + p.sips + ' 口' : '杯底还留着一点奶香。')
}
