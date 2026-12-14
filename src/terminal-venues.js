import { harborVenues } from './harbor-town.js'

export const terminalVenues = { 3: harborVenues, 4: [] }
export function venueAt(line, x, z) {
  return terminalVenues[line]?.find(
    (v) => Math.abs(x - v.x) < v.d / 2 - 0.13 && Math.abs(z - v.z) < v.w / 2 - 0.13,
  )
}
export function venueFits(line, x, z) {
  for (const v of terminalVenues[line] || []) {
    const dx = x - v.x,
      dz = z - v.z,
      ax = Math.abs(dx),
      az = Math.abs(dz)
    if (ax > v.d / 2 + 0.21 || az > v.w / 2 + 0.21) continue
    if (az > v.w / 2 - 0.27) return false
    if (ax > v.d / 2 - 0.27 && !((v.door === 'east' ? dx : -dx) > 0 && az < (v.radius ?? 1.1) - 0.19))
      return false
    if (v.block?.some(([u, w, h, d]) => Math.abs(x - u) < h && Math.abs(z - w) < d)) return false
  }
  return true
}
export function venueSheet(v, action, state) {
  if (v.kind === 'gear') {
    return {
      story: '墙上挂着补过三次的渔网。靠窗的盒子里，铜铃是从老船上拆下来的。',
      buttons: [
        ['bell', '轻敲船铃'],
        ['tide', '翻开潮汐簿'],
      ],
      result:
        action === 'bell'
          ? '叮、当。第二声从门外的海面传回来。'
          : action === 'tide'
            ? state.rain > 0.2
              ? '页边写着：雨脚一密，先把船头绳收一扣。'
              : '红笔画了一道线：落潮后，白沙滩边能看见第二道礁。'
            : '',
    }
  }
  if (v.kind === 'coop') {
    const hour = Math.floor(state.minute / 60)
    return {
      story: '窗边的白板写着船名，每艘船都用和船帆一样的颜色标记。',
      buttons: [
        ['board', '看今日回港板'],
        ['album', '翻港口旧相册'],
      ],
      result:
        action === 'board'
          ? hour >= 16
            ? '红帆 · 已过海堤；蓝帆 · 在外湾等潮。'
            : '蓝帆 · 西湾试风；红帆 · 傍晚回港。'
          : action === 'album'
            ? '第一张：海堤还没修，大家把小船沿斜坡拖回家。第二张多了末班电车。'
            : '',
    }
  }
  return { story: v.subtitle, buttons: [], result: '' }
}
