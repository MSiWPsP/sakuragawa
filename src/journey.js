import { clockText } from './climate.js'
import { audio } from './sound.js'
import { cleanPostcard } from './postcards.js'

export const stops = [-28, -2, 34]
export const stations = ['海岸通', '樱川町', '花见坂', '七里海岸', '稻穗原']
export const goods = [
  ['樱花饭团', '桜ごはん', 168, 'rice', 5, '一丝盐渍樱花的香气。'],
  ['红鲑饭团', '紅鮭', 148, 'rice', 0, '海苔咔嚓一声，里面是烤鲑鱼。'],
  ['樱花汽水', '桜ソーダ', 158, 'drink', 5, '细小的气泡在舌尖绽开。'],
  ['冰绿茶', '緑茶', 128, 'drink', 2, '清苦过后，茶香回甘。'],
  ['赏花便当', 'お花見', 498, 'meal', 5, '炸虾、煎蛋和一颗酸梅。'],
  ['海苔薯片', 'のり塩', 158, 'chips', 1, '脆脆的，带一点海盐味。'],
  ['深焙咖啡', '深煎珈琲', 120, 'drink', 1, '浓郁的烘焙香，微微发苦。'],
  ['草莓牛奶', 'いちご', 178, 'milk', 5, '草莓的酸甜和牛奶刚刚好。'],
].map(([name, jp, price, type, variant, taste], id) => ({
  id,
  name,
  jp,
  price,
  type,
  variant,
  taste,
  drink: type === 'drink' || type === 'milk',
}))
export const blank = () => goods.map(() => 0)
export const count = (items) => items.reduce((a, b) => a + b, 0)
export const discount = (items) => 6 * Math.floor(items[3] / 2)
export const total = (items) =>
  items.reduce((sum, n, i) => sum + n * goods[i].price, 0) - discount(items)
export const atTill = (s) => s.inside && s.x < -9.43 && s.x > -11.25 && s.z > 3.81 && s.z < 6.44
export const platform = (s) => (s.near?.id.startsWith('rail') ? Number(s.near.id.slice(-1)) : -1)
const key = 'sakuragawa.pocket.v1'
const valid = (n) => Number.isSafeInteger(n) && n >= 0 && n < 1e8
const list = (a) => Array.isArray(a) && a.length === goods.length && a.every(valid)
export function pocket() {
  try {
    const p = JSON.parse(localStorage.getItem(key))
    if (
      p &&
      valid(p.yen) &&
      list(p.bag) &&
      valid(p.rides) &&
      valid(p.orders) &&
      valid(p.visited) &&
      (!p.receipt || (list(p.receipt.cart) && valid(p.receipt.yen) && valid(p.receipt.minute))) &&
      (!p.ticket ||
        ([0, 1, 2, 3, 4].includes(p.ticket.from) &&
          [0, 1, 2, 3, 4].includes(p.ticket.to) &&
          valid(p.ticket.minute)))
    ) {
      if (![0, 1].includes(p.coffee) || ![1, 2, 3].includes(p.sips)) p.sips = 0
      for (const field of ['flowers', 'vase2', 'vase5'])
        if (![0, 1, 2].includes(p[field])) p[field] = null
      p.postcard = cleanPostcard(p.postcard)
      p.lastPostcard = cleanPostcard(p.lastPostcard)
      if (p.lastPostcard?.phase !== 'replied') p.lastPostcard = null
      return p
    }
  } catch {}
  return { yen: 2000, bag: blank(), receipt: null, ticket: null, rides: 0, orders: 0, visited: 0 }
}
export function savePocket(s) {
  try {
    localStorage.setItem(key, JSON.stringify(s.pocket))
  } catch {}
}
export function recordRide(s) {
  const p = s.pocket
  p.ticket = { from: s.trip.from, to: s.rail.i, minute: s.trip.minute }
  p.rides++
  p.visited |= 1 << s.rail.i
  savePocket(s)
}
export function shelf(s, near) {
  if (!s.inside) return near
  if (atTill(s) && count(s.cart)) return { id: 'checkout', name: '找葵结账　¥' + total(s.cart) }
  if (near && near.id !== 'snack' && near.id !== 'cat') return near
  if (atTill(s)) return null
  // Project a short way into the aisle for the one-key pick-up.
  const x = s.x - 1.18 * Math.sin(s.yaw),
    z = s.z - 1.18 * Math.cos(s.yaw)
  let i
  if (z < 1.45) i = x < -11.25 ? 2 : x > -6.7 ? 7 : s.pitch < -0.32 ? 4 : 1
  else if (z < 3.35 && Math.abs(x + 9) > 1.08) i = x < -9 ? 3 : 5
  else if (z < 5.27 && x > -8) i = s.pitch < -0.36 ? 4 : 0
  else if (near?.id === 'snack' || s.z < 5.5) i = 0
  if (i === undefined) return null
  return { id: 'snack', name: '拿取' + goods[i].name + '　¥' + goods[i].price, item: i }
}
export function handItem(s, item, kind = 'hold') {
  s.item = item < 0 ? null : { id: item, kind, since: s.t }
}
export function clearCart(s) {
  if (!count(s.cart)) return false
  s.cart = blank()
  if (s.item?.kind === 'pick') s.item = null
  return true
}
export function shopping(s, show, note) {
  function change(i, dir) {
    if (!s.inside || !goods[i] || s.cart[i] + dir < 0) return
    if (dir > 0 && count(s.cart) >= 12) {
      note('购物篮已满 · 最多 12 件')
      return
    }
    s.cart[i] += dir
    if (dir === 1) handItem(s, i, 'pick')
    else if (s.item?.kind === 'pick' && !s.cart[s.item.id])
      handItem(
        s,
        s.cart.findIndex((n) => n > 0),
        'pick',
      )
    audio.cue(dir === 1 ? 'pick' : 'snap')
  }
  function check() {
    if (!count(s.cart)) return
    if (!atTill(s)) {
      show()
      s.yaw = Math.atan2(s.x + 11.21, s.z - 5.32)
      s.pitch = -0.095
      if (s.item?.kind === 'pick') s.item.since = s.t
      s.tillHint = '往前走到 ① 收银台，选择「找葵结账」'
      note(s.tillHint, 4)
      return
    }
    show('checkout')
  }
  function take(i) {
    const before = s.cart[i]
    change(i, 1)
    if (s.cart[i] > before) note(goods[i].name + ' 放入购物篮 · 共 ¥' + total(s.cart), 1.8)
  }
  function transact(id) {
    const p = s.pocket
    const [op, str] = id.split('-')
    const i = Number(str)
    switch (op) {
      case 'pocket':
        show('pocket')
        break
      case 'shop':
        if (s.inside) show('shop')
        break
      case 'plus':
      case 'minus':
        if (['shop', 'checkout'].includes(s.panel)) change(i, op === 'plus' ? 1 : -1)
        break
      case 'till':
        check()
        break
      case 'loadcard':
        if (p.yen < 2000 || (s.panel === 'checkout' && p.yen < total(s.cart))) {
          p.yen += 2000
          savePocket(s)
          audio.cue('stamp')
        }
        break
      case 'pay': {
        const amount = total(s.cart)
        if (s.panel !== 'checkout' || !atTill(s) || !amount || amount > p.yen) break
        p.yen -= amount
        p.orders++
        p.receipt = { cart: s.cart.slice(), yen: p.yen, minute: Math.floor(s.minute) }
        p.bag = p.bag.map((n, k) => n + s.cart[k])
        savePocket(s)
        const first = s.item?.kind === 'pick' ? s.item.id : s.cart.findIndex((n) => n > 0)
        clearCart(s)
        s.paidAt = s.t
        s.near = null
        note('葵 · 谢谢惠顾，祝你散步愉快！', 3.3)
        s.speech = s.toast
        handItem(s, first)
        audio.cue('cash')
        show('receipt')
        break
      }
      case 'receipt':
        if (p.receipt) show('receipt')
        break
      case 'carry':
      case 'eat':
        if (!p.bag[i] || s.panel !== 'pocket') break
        show()
        if (op === 'carry') {
          handItem(s, i)
          note('拿出' + goods[i].name + ' · 在随身包里可以收起或享用')
          audio.cue('pick')
        } else {
          p.bag[i]--
          savePocket(s)
          handItem(s, i, 'eat')
          audio.cue(goods[i].drink ? 'sip' : 'bite')
          note(goods[i].name + ' · ' + goods[i].taste)
        }
        break
      case 'putaway':
        handItem(s, -1)
        show()
        break
      case 'stub':
        if (p.ticket) {
          show()
          handItem(s, 8)
          note(
            stations[p.ticket.from] +
              ' → ' +
              stations[p.ticket.to] +
              '　' +
              clockText(p.ticket.minute) +
              ' 发车',
          )
        }
        break
      default:
        return false
    }
    return true
  }
  return { transact, take, check }
}
