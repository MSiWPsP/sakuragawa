import { harborVenues } from './harbor-town.js'
import { inahoVenues, inahoRoomAt } from './inaho-town.js'

export const terminalVenues = { 3: harborVenues, 4: inahoVenues }
export function venueAt(line, x, z) {
  if (line === 4) return inahoRoomAt(x, z)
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
  if (v.kind === 'mill')
    return {
      story: '门外的水渠接进木槽，屋里还能看见石臼与米俵。',
      buttons: [
        ['mill', '扳动水闸'],
        ['rice', '接一捧新米'],
      ],
      result:
        action === 'mill'
          ? state.millGate
            ? '水闸抬起。出去时留意东面，木轮会转得更快。'
            : '水闸回落，木轮又慢了下来。'
          : action === 'rice'
            ? '手里是温热的新米，闻着有一点谷壳的清香。'
            : '',
    }
  if (v.kind === 'radio')
    return {
      story: '墙上一张纸条：长途天气问海边，短时阵雨看西山。收音机还停在 83.5。',
      buttons: [
        ['field', '调到花田频道'],
        ['school', '播放放学铃'],
      ],
      result:
        action === 'field'
          ? state.rain > 0.1
            ? '田埂路湿，回站走北道口，檐下有干长椅。'
            : '今天风向西。去风车丘，从田埂上看得最清楚。'
          : action === 'school'
            ? '四个音顺着田埂散开。窗边还放着一把放学没人领的伞。'
            : '',
    }
  if (v.kind === 'hall')
    return {
      story: '地炉边铺着草席，窗格外是稻荷鸟居。这里不卖吃的，来客可以自己捏。',
      buttons: [
        ['onigiri', '捏一个盐饭团'],
        ['windbell', '听檐下的风铃'],
      ],
      result:
        action === 'onigiri'
          ? state.townRice
            ? '用刚才接的新米捏了一个。里面还留着碾米房的热气。'
            : '一小撮盐，捏三下。刚好一口吃完。'
          : action === 'windbell'
            ? '风绕过鸟居，再轻敲两次檐铃。'
            : '',
    }
  return { story: v.subtitle, buttons: [], result: '' }
}
