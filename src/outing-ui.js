import { terminalVenues, venueSheet } from './terminal-venues.js'
import { trailGuide } from './trail-guides.js'
import { townVenues, townPanel, townKeepsakes } from './town-days.js'
import { photoWeather, photoSpots, replyText } from './postcards.js'
import { lines, stage, views, lineOf, localZ, sightsOutside } from './express.js'
import { blossoms, drinks, hasFlowers, coffeeInHand, roomName } from './visits.js'
import { clockText } from './climate.js'
import { stations, goods, platform, atTill, count, total, discount } from './journey.js'

const $ = (id) => document.getElementById(id)
const num = (n) => String(n).padStart(4, '0')
const money = (n) => '¥' + n.toLocaleString('en-US')
const button = (id, text, cls = '', off = false) =>
  `<button data-do="${id}" class="${cls}" ${off ? 'disabled' : ''}>${text}</button>`
const wide = (id, text, off) => button(id, text, 'go', off)
const stamp = `<i class="rubber">桜川線<br>乗車済</i>`
const art = `<svg viewBox="0 0 480 135" class="lineArt" aria-hidden="true">
<defs><linearGradient id="air" x2="0" y2="1"><stop stop-color="#95c3ce"/><stop offset="1" stop-color="#fff3cd"/></linearGradient></defs>
<path fill="url(#air)" d="M0 0H480V135H0Z"/>
<circle fill="#fff6df" cx="405" cy="42" r="24"/>
<path fill="#7b99b2" d="M70 110L179 66 212 33 241 31 275 64 368 105Z"/>
<path fill="#fff9eb" d="M172 70L212 33 241 31 281 70 247 51 253 65 227 47 208 62 207 52Z"/>
<path fill="#608785" d="M0 55Q79 61 134 82L174 77 233 96 293 75 341 86 480 47V115H0Z"/>
<path fill="#689fa9" d="M0 99H480V135H0Z"/>
<path stroke="#c0d9ce" stroke-width="2" d="M0 108h69m17 9h91m39-12h96m43 15h69m-32-15h85M48 125h56"/>
<g fill="#49575d"><path d="M0 109L480 97V106L0 118Z"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${20 + i * 89} ${113 - 2 * i}h9v28h-9Z"/>`).join('')}</g>
<g transform="translate(129 65) rotate(-1.5)">${[0, 1].map((j) => `<g transform="translate(${97 * j} 0)"><rect width="95" height="38" fill="#a43037" rx="5"/><path d="M0 4H95V24H0Z" fill="#fff0c5"/><rect x="4" y="-3" width="86" height="5" rx="2" fill="#576271"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${5 + i * 12.5}" y="8" rx="1" width="9" height="12" fill="#3b5968"/>`).join('')}<path stroke="#e89269" stroke-width="2" d="M0 27H95"/></g>`).join('')}</g>
<path fill="none" stroke="#5b5355" stroke-width="2" d="M0 39L480 26M104 110V21m-7 11h26m231 72V15m-6 13h27"/>
<path fill="none" stroke="#6e5257" stroke-width="8" d="M0 126Q10 46 92 25M480 130Q458 87 423 85"/>
${[
  [9, 45, 48],
  [29, 14, 41],
  [72, 22, 30],
  [105, 14, 24],
  [139, 1, 23],
  [450, 116, 37],
  [472, 84, 31],
  [413, 110, 24],
  [390, 125, 23],
]
  .map(
    ([x, y, r], i) => `<circle fill="${i % 2 ? '#f3aabd' : '#f9c7cd'}" cx="${x}" cy="${y}" r="${r}"/>`,
  )
  .join('')}
${Array.from({ length: 31 }, (_, i) => `<ellipse fill="#fff0e5" cx="${i % 2 ? 412 + ((i * 23) % 69) : (i * 39) % 109}" cy="${i % 2 ? 91 + ((i * 9) % 39) : (i * 31) % 43}" rx="4" ry="2.6"/>`).join('')}
</svg>`
const colors = ['#da6f84', '#ca513e', '#dc6290', '#4e9271', '#994736', '#335b88', '#604332', '#de7e91']
function product(g) {
  const c = colors[g.id],
    rice = g.type === 'rice'
  const shape = rice
    ? `<path d="M7 65Q2 64 6 55L30 9Q35 1 40 9L64 55Q68 64 62 65Z" fill="${g.id ? '#273341' : '#f6beb9'}"/><path d="M35 6v14" stroke="#ef5045" stroke-width="5"/><rect x="17" y="33" width="36" height="28" fill="ivory" rx="2"/>`
    : g.type === 'meal'
      ? `<rect x="1" y="11" width="68" height="48" rx="5" fill="#443335"/><rect x="6" y="16" width="28" height="38" rx="3" fill="#fffbed"/><circle cx="20" cy="34" r="5" fill="#ce3d4a"/>${['#d78747', '#72a550', '#f7b743', '#b76b37'].map((v, i) => `<circle cx="${43 + (i % 2) * 13}" cy="${24 + 18 * Math.floor(i / 2)}" r="7.3" fill="${v}"/>`).join('')}`
      : g.type === 'chips'
        ? `<path d="M12 7H58L55 29 58 63H12L15 30Z" fill="${c}"/><path stroke="#96a592" stroke-width="2" d="M14 12H56M14 59H56"/><ellipse cx="29" cy="46" rx="11" ry="6" fill="#e6aa54"/><ellipse cx="42" cy="47" rx="9" ry="6" fill="#ffdb7d"/>`
        : `<path d="M19 61V23L27 13V7H43V13L51 23V61Q51 66 46 66H24Q19 66 19 61Z" fill="${c}"/><path stroke="#fff7dd" stroke-width="2" d="M19 24H51M19 57H51"/><rect x="25" y="4" width="20" height="8" rx="2" fill="${g.id === 7 ? c : '#cac6ae'}"/><ellipse cx="35" cy="39" rx="14" ry="11" fill="#fff9e5"/><path d="M23 22V59" stroke="#fffb" stroke-width="2"/>`
  return `<svg class="pack" viewBox="0 0 70 70" aria-hidden="true">${shape}${g.type === 'meal' ? '' : `<text x="35" y="${rice ? 51 : g.type === 'chips' ? 33 : 43}" fill="${g.type === 'chips' ? 'white' : c}" text-anchor="middle" font-size="11" font-weight="900">${['桜', '紅鮭', '桜', '茶', '', 'のり', '珈琲', '苺'][g.id]}</text>`}</svg>`
}
function storeFront(s) {
  const n = count(s.cart)
  return `<div class="haru"><b>✿ はるマート</b> HARU MART</div>
  <div class="pad"><h1>春日便利店</h1><p>今日推荐　樱花饭团 · 冰绿茶两瓶 ¥250</p>
  <div class="goods">${goods.map((g, i) => `<div>${product(g)}<div><b>${g.name}</b><em>${money(g.price)}</em></div>${controls(s.cart, i, n)}</div>`).join('')}</div>
  <div class="bill"><span>购物篮　${n} / 12</span><b>${money(total(s.cart))}</b></div>
  ${wide('till', atTill(s) ? '在收银台结账　→' : '前往收银台　→', !n)}
  <footer>${n === 12 ? '购物篮满了，可以先去结账。' : '离店前请结账，未付款的商品会自动放回。'}</footer></div>`
}
function controls(cart, i, n) {
  const label = goods[i].name
  return `<div class="quantity">${cart[i] ? `<button aria-label="放回${label}" data-do="minus-${i}">−</button><b>${cart[i]}</b>` : ''}<button aria-label="拿取${label}" data-do="plus-${i}" ${n >= 12 ? 'disabled' : ''}>＋</button></div>`
}
function receipt(s) {
  const p = s.pocket,
    paid = s.panel === 'receipt',
    r = paid ? p.receipt : { cart: s.cart, minute: s.minute, yen: p.yen }
  const n = count(r.cart),
    yen = total(r.cart),
    save = discount(r.cart)
  return `<div class="pad"><div class="paperSlip"><h1>はるマート</h1>
  <p>桜川駅前店　·　レジ 01　葵</p>
  <div class="bill"><span>${clockText(r.minute)}　${paid ? 'No. ' + num(p.orders) : 'お会計'}</span><b>${paid ? '已结账' : '确认商品'}</b></div>
  ${goods.map((g, i) => (r.cart[i] ? `<div class="bill row">${g.name}${paid ? ' × ' + r.cart[i] : controls(r.cart, i, n)}<b>${money(g.price * r.cart[i])}</b></div>` : '')).join('')}
  ${save ? `<div class="bill">绿茶优惠<b>− ${money(save)}</b></div>` : ''}
  <div class="bill due">合计　${n} 件<b>${money(yen)}</b></div>
  <div class="bill">樱川卡余额<b>${money(r.yen)}</b></div>
  ${paid ? '<div class="code"></div><p>ありがとうございました</p>' : ''}</div>
  ${paid ? wide('pocket', '打开随身包') + button('close', '继续散步', 'textBtn') : n ? (p.yen >= yen ? wide('pay', '用樱川卡支付　' + money(yen)) : wide('loadcard', '余额不足 · 领取 ¥2,000 游览金')) : wide('shop', '回去挑选商品')}
  ${paid ? '' : '<footer>游戏内虚拟支付 · 不涉及真实货币</footer>'}</div>`
}
function excursion(i) {
  const l = lines[i]
  return `<button class="lineChoice" data-do="express${i}" style="--rail:${l.tint}">
 <svg viewBox="0 0 92 76" aria-hidden="true"><path fill="${i === 3 ? '#94d3e8' : '#f7d38f'}" d="M0 0h92v76H0Z"/><circle fill="#fff8dd" cx="66" cy="19" r="12"/>
 ${i === 3 ? '<path fill="#528ba5" d="M0 52 31 16 39 16 74 49Z"/><path fill="#fff" d="M17 32 31 16 39 16 56 33 39 25 32 30 30 25Z"/><path fill="#2586a6" d="M0 44H92V76H0Z"/><path stroke="white" stroke-width="2" d="M0 58h19m5 6h15m4-11h22"/><path fill="#195569" d="M36 76 54 58 75 53 92 55V76Z"/><path fill="#fff" d="M62 60 65 28H74L78 60Z"/><path fill="#ce5339" d="M60 29 70 20 80 29ZM64 39H75L76 46H63Z"/>' : '<path d="M0 46 Q22 20 92 46V76H0" fill="#7e9f51"/><path d="M0 49 Q79 42 92 62V76H0" fill="#e9ad36"/><path fill="#668d33" d="M0 74Q25 42 92 47V76H0Z"/><path fill="#fff" d="M28 46 32 13 35 46ZM31 21 24 0 30 0 34 22 60 22 55 26 33 24 18 43 15 39Z"/>'}
 </svg><div><small>${l.code}　·　${l.duration} 秒</small><b>${stations[i]}</b><span>${l.hint}</span></div><i>→</i></button>`
}
function railMap(s) {
  const e = s.express,
    i = lineOf(s),
    l = lines[i]
  const map = `<svg class="regionMap" viewBox="-48 -53 98 106"><rect x="-47" y="-46" width="94" height="92" fill="#bfd5a0"/>
 <path d="M-16 -48V48M-46 -16H45M-46 16H45" stroke="#fff4d5" stroke-width="4"/>
 ${i === 3 ? '<path d="M-32 -47V47" stroke="#f2dbac" stroke-width="19"/><path d="M-42 -47V47" stroke="#6db8ce" stroke-width="12"/>' : '<path d="M-27 -44V-21M-27 -11V11" stroke="#e7ae37" stroke-width="11"/>'}
 ${terminalVenues[i].length ? `<path d="${i === 3 ? 'M14 -16V16H-13V-16ZM-13 -16V-29.4H-40' : 'M9.14 -16V16H-17V-16ZM9.14 -16H21V-23M-17 -6H-10M-9 16V24M-17 24H-33.6V27'}" fill="none" stroke="#805244" stroke-width="1.05" stroke-dasharray="2 2"/>` : ''}
 <path d="M5.73 -48V48" stroke="#695b50" stroke-width="2.6"/><path d="M5.73 -48V48" stroke="#eee" stroke-width="1.3" stroke-dasharray="1 1"/>
 ${[...sightsOutside[i], ...(i === 3 ? [[-39, -29.4, '旧栈桥']] : [[-33.6, 27, '田边候亭']]), ...terminalVenues[i].map((v) => [v.x, v.z, v.name]), [9, 0, stations[i] + '站']].map(([x, z, n]) => `<circle cx="${x}" cy="${z}" r="1.6" fill="${l.tint}"/><text x="${x}" y="${z - 3}" font-size="3.3" text-anchor="middle" stroke="#fff9e9" stroke-width=".86" paint-order="stroke" fill="#17374b" font-weight="700">${n}</text>`).join('')}
 <g id="awayFriends"></g><g transform="translate(${s.x} ${localZ(s)}) rotate(${(-s.yaw * 180) / Math.PI})"><path d="M0 -3L-2 2L0 1L2 2Z" fill="#e24560" stroke="white" stroke-width=".55"/></g></svg>`
  return `${e ? art : ''}<div class="pad" style="--accent:${l.tint}"><small>${l.code}　/　${l.latin}</small><h1>${e ? stations[s.trip.from] + ' → ' + stations[s.trip.to] : stations[i] + ' · 散策'}</h1>
 ${e ? `<div class="trackList">${l.stages.map(([at, n]) => `<span class="${stage(i, e.d) === n ? 'here' : ''}">${n}</span>`).join('')}</div><p>按 E 在左右车窗、前方展望和车内切换。按 Q 入座，按 P 拍照。推摇杆或按方向键可以离开观景位。</p>${wide('close', '继续观景')}${button('guided', '自动选择观景位置', 'textBtn')}${button('fast-arrive', '跳过沿途风景，直接到站', 'textBtn')}` : `${map}<p>${terminalVenues[i].length ? '沿虚线绕一圈，两处平交道口都可过轨。带屋名的建筑可以步行进入。' : '沿路散步，靠近地标时可取景拍照。'}返回站台乘坐观光电车。</p>${button('trail-guide', '散步指南　→', 'textBtn')}${s.near?.id === 'return' ? wide('express' + i, '乘车返回樱川町　→') : wide('platform', '前往站台　→')}${button('home', '快速返回樱川町', 'textBtn')}`}</div>`
}
function terminalVisit(s, icon) {
  const v = s.terminalVenue
  if (!v) return ''
  const data = venueSheet(v, s.townAction, s)
  return `<div class="pad venue terminal-visit"><div class="crest">${icon('water')}</div><small>${v.subtitle}</small><h1>${v.name}</h1><p>${data.story}</p>
  ${data.buttons.map(([id, label]) => wide('town-' + id, label)).join('')}${data.result ? `<div class="terminal-note" aria-live="polite">${data.result}</div>` : ''}
  ${wide('close', '继续漫游')}</div>`
}
function route(s) {
  const from = platform(s),
    to = s.destination,
    hops = Math.abs(to - from)
  return `${art}<div class="pad"><small>SAKURAGAWA RAILWAY　/　305</small>
  <h1>樱川线 · 乘车券</h1>
  <p>${stations[from]}出发 · ${s.rail.i === from && !s.rail.travel ? '选择观光线直接上车' : '选线候车，列车进站后自动上车'}</p>
  ${excursion(3)}${excursion(4)}<small>镇内普通列车</small>
  <div class="route">${stations
    .slice(0, 3)
    .map(
      (
        name,
        i,
      ) => `<button data-do="dest-${i}" class="${i === from ? 'origin' : i === to ? 'dest' : ''}" ${from === i ? 'disabled' : ''}>
  <i>0${i + 1}</i><b>${name}</b><span>${i === from ? '本站' : i === to ? '目的地' : '选择此站'}</span></button>`,
    )
    .join('')}</div>
  <div class="ticket"><small>普通乗車券　｜　片道</small>
  <h2>${stations[from]}　→　${stations[to]}</h2>
  <span>${hops} 站 · ${hops === 2 ? '经停樱川町' : to === 0 ? '海滨方向' : to === 2 ? '花见方向' : '站前商店街'}</span>
  <i class="rubber">桜川線<br>当日限</i></div>
  ${wide('depart', s.rail.i === from && !s.rail.travel ? '领取车票并上车　→' : '领取车票并候车　→')}
  ${button('quick-ride', '搭乘普通车 · 只坐一站', 'textBtn')}
  <footer>免费乘车 · 途中可坐下看风景，到站自动下车。</footer></div>`
}
function cardPaper(card) {
  if (!card || card.phase === 'blank') return ''
  const label = photoSpots[card.line - 3][card.spot]
  const h = String(Math.floor(card.minute / 60)).padStart(2, '0')
  const m = String(card.minute % 60).padStart(2, '0')
  return `<figure class="postcardPaper">${card.image ? `<img src="${card.image}" alt="${label}的明信片照片">` : ''}
  <figcaption><b>${stations[card.line]} · ${label}</b><span>${h}:${m} · ${photoWeather[card.weather]}</span></figcaption>
  ${card.phase === 'replied' ? `<blockquote>${replyText(card)}</blockquote>` : ''}</figure>`
}
const cardStatus = {
  blank: '空白明信片 · 在外站标记取景点按快门',
  exposed: '已拍摄 · 回邮局暗房冲印',
  printed: '已冲印 · 投进红邮筒',
  sent: '已寄出 · 回邮局柜台收信',
  replied: '收到回信',
}
function postOffice(s, icon) {
  const card = s.pocket.postcard
  const darkroom = s.near?.id === 'visit-darkroom'
  const title = darkroom ? '红灯暗房' : '樱川邮局'
  let content = !card || card.phase === 'replied' ? wide('visit-blank', '领一张空白明信片　·　免费') : ''
  if (card?.phase === 'exposed')
    content += darkroom
      ? wide('visit-print', '让照片在红灯下显影　→')
      : '<p>往店里走，到红灯下冲印明信片。</p>'
  return `<div class="pad venue post"><div class="crest">${icon('camera')}</div><small>SAKURAGAWA POST　/　桜川郵便局</small>
  <h1>${title}</h1><p>${darkroom ? '红灯亮着。照片从药水里一点点显影。' : '想寄一小段旅途？两条观光线的取景点都可以拍。'}</p>
  ${card ? `<div class="bill"><b>${cardStatus[card.phase]}</b></div>` : ''}
  ${cardPaper(card)}${content}${wide('close', '继续漫游')}</div>`
}
function venue(s, icon) {
  const r = s.room,
    p = s.pocket,
    flowers = hasFlowers(p),
    vase = p['vase' + r.id]
  if (townVenues[r.kind]) return townPanel(s)
  if (r.kind === 'post') return postOffice(s, icon)
  const cafe = r.kind === 'cafe',
    home = r.kind === 'home'
  const cost = cafe ? 280 : flowers ? 0 : 360
  const row = (id, name, tip, tag, col) =>
    button(
      'visit-' + id,
      `<i style="background:${col}"></i><div><b>${name}</b><small>${tip}</small></div><strong>${tag}</strong>`,
      'order',
      p.yen < cost,
    )
  let content = ''
  if (home) {
    content =
      `<p>壁龛里的花瓶 · ${blossoms[vase] || '等一束花'}<br>随身花束 · ${blossoms[p.flowers] || '还没有选花'}</p>` +
      (flowers || vase != null
        ? wide('visit-vase', flowers ? (vase != null ? '交换花束' : '把花插进花瓶') : '取回花束')
        : '<button class="go" data-to="7">前往海风花店　→</button>') +
      '<p>花束会保存在这户人家。走到壁龛旁，按 E 可以播放音乐。</p>'
  } else if (cafe && p.sips) {
    content =
      `<p>${drinks[p.coffee]}还剩 ${p.sips} 口，喝完再点下一杯吧。</p>` +
      wide('coffee', coffeeInHand(s) ? '喝一口' : '拿出饮品')
  } else {
    content =
      (cafe ? drinks : blossoms)
        .map((name, i) =>
          row(
            cafe ? ['latte', 'matcha'][i] : 'flowers' + i,
            name,
            cafe
              ? ['深烘浓缩 · 鲜牛奶', '宇治抹茶 · 绵密奶泡'][i]
              : ['柔粉色 · 早春', '向阳黄 · 初夏', '雾紫色 · 雨季'][i],
            cost ? money(cost) : '换花',
            cafe ? ['#bd8255', '#8da65f'][i] : ['#ef8d9b', '#ecb934', '#a295e1'][i],
          ),
        )
        .join('') +
      (cost > p.yen ? wide('loadcard', '领取 ¥2,000 游览金') : '') +
      `<p>${cafe ? '可带走，也可以到窗边坐下，按 Q 小口慢饮。' : flowers ? '带着花束可以免费换花。' : '带到民宅，放进壁龛里的花瓶。'}</p>`
  }
  return `<div class="pad venue ${r.kind}"><div class="crest">${icon(r.icon)}</div><small>桜川町　/　${r.jp}</small><h1>${r.name}</h1>
 <div class="bill"><b>${roomName(s)}</b><span>余额　${money(p.yen)}</span></div>${content}</div>`
}
const bagCount = (p) => count(p.bag) + Number(!!p.sips) + Number(hasFlowers(p)) + Number(!!p.postcard)
function bag(s) {
  const p = s.pocket,
    t = p.ticket
  return `<div class="pad"><small>SAKURAGAWA　/　旅の記録</small>
  <h1>随身包</h1><div class="ic"><span>桜 川 カ ー ド</span><strong>${money(p.yen)}</strong>
  ${p.yen < 2000 ? button('loadcard', '领 ¥2,000 游览金') : '<span>IC</span>'}</div>
  <div class="bill"><b>随身物品　${bagCount(p)}</b>${s.item ? button('putaway', '收起手中物品') : ''}</div>
  ${p.sips ? `<div class="bagLine"><b>${drinks[p.coffee]} · 剩 ${p.sips} 口</b>${button('coffee', coffeeInHand(s) ? '喝一口' : '拿出')}</div>` : ''}
  ${hasFlowers(p) ? `<div class="bagLine"><b>${blossoms[p.flowers]} · 花束</b>${button('visit-bouquet', '拿出')}</div>` : ''}
  ${bagCount(p) ? goods.map((g, i) => (p.bag[i] ? `<div class="bagLine">${product(g)}<b>${g.name} × ${p.bag[i]}</b>${button('carry-' + i, '拿出')}${button('eat-' + i, g.drink ? '喝掉' : '吃掉')}</div>` : '')).join('') : '<p>在春日便利店结账后，就能带上喜欢的食物去散步。</p>'}
  ${p.postcard ? `<div class="bill"><b>${cardStatus[p.postcard.phase]}</b></div>${cardPaper(p.postcard)}` : ''}
  ${p.aobaTea & 1 ? '<div class="bagLine teaTag"><b>青叶村茶签 · 新茶</b><span>雨后嫩芽，清甜回甘</span></div>' : ''}
  ${p.aobaTea & 2 ? '<div class="bagLine teaTag roast"><b>青叶村茶签 · 焙茶</b><span>炭火慢焙，栗香悠长</span></div>' : ''}
  ${p.hillTune === true ? '<div class="bagLine"><b>花见坂的四块彩砖 · 放学曲</b></div>' : ''}
  ${p.lastPostcard ? `<details><summary>上一张明信片与回信</summary>${cardPaper(p.lastPostcard)}</details>` : ''}
  ${townKeepsakes(p)}
  ${p.receipt ? button('receipt', '查看上次的购物小票　→', 'textBtn') : ''}
  <div class="ticket">${t ? `<small>乘车纪念　No. ${num(p.rides)}</small><h2>${stations[t.from]}　→　${stations[t.to]}</h2>${stamp}${button('stub', '拿出纪念车票　→')}` : '<b>樱川线</b><p>坐电车到站后，留下一张纪念车票。</p>'}
  <div class="punches">${stations.map((v, i) => `<span class="${p.visited & (1 << i) ? 'punched' : ''}">${v}</span>`).join('')}</div></div>
  ${wide('close', '继续漫游')}</div>`
}
export function outingUI(s, change, icon) {
  change('ticketInHand', s.body?.prop === 8, (v) => document.body.toggleAttribute('data-ticket', v))
  change('tasting', s.item?.kind === 'eat', (v) => document.body.toggleAttribute('data-tasting', v))
  const modal = [
    'shop',
    'checkout',
    'receipt',
    'pass',
    'pocket',
    'venue',
    'railmap',
    'town-venue',
    'trail-guide',
  ].includes(s.panel)
  const trip = s.mode === 'ride',
    origin = platform(s),
    p = s.pocket
  const visible =
    s.room ||
    s.inside ||
    trip ||
    origin >= 0 ||
    bagCount(p) ||
    p.aobaTea ||
    p.town.books ||
    p.town.bath ||
    p.town.bell ||
    p.town.best != null ||
    p.receipt ||
    p.ticket ||
    s.item
  const action = trip
    ? s.seat
      ? '起身'
      : '坐在窗边'
    : s.region
      ? '区域地图'
      : origin >= 0 && s.waiting < 0
        ? ''
        : s.inside
          ? '挑选商品'
          : coffeeInHand(s)
            ? '喝一口'
            : s.near?.id === 'visit-menu'
              ? '和店主聊天'
              : roomName(s)
  change('second', action, (label) => {
    $('secondary').innerHTML = label ? '<kbd>Q</kbd>' + label : ''
    $('sideActions').classList.toggle('duo', !!label)
  })
  const n = count(s.cart)
  change('bag', visible ? [n, total(s.cart), bagCount(p), s.inside].join() : '', (k) => {
    $('pocket').hidden = !k
    $('pocket').innerHTML =
      icon('bag') +
      (n
        ? '购物篮 ' + n + ' · ' + money(total(s.cart)) + ' <kbd>Q</kbd>'
        : '随身包' + (bagCount(p) ? ' ' + bagCount(p) : '') + ' <kbd>I</kbd>')
    $('pocket').dataset.do = n ? 'shop' : 'pocket'
  })
  const r = s.rail,
    next = r.i + (r.travel ? r.dir : 0)
  const label = s.express
    ? stage(s.express.line, s.express.d) +
      '　' +
      (r.travel ? '余 ' + Math.ceil(r.timer) + ' 秒' : '即将发车')
    : trip
      ? (r.travel ? '下一站　' : '停靠　') + stations[next] + '　' + Math.ceil(r.timer) + 's'
      : origin >= 0
        ? r.i === origin && !r.travel
          ? '列车已到站'
          : '列车运行中'
        : ''
  change('railLabel', label + '|' + s.trip?.to, () => {
    $('trip').hidden = !label
    $('trip').innerHTML = label
      ? icon('train') +
        `<div><small>桜川線　${trip ? '开往 ' + stations[s.trip.to] : s.waiting >= 0 && s.trip ? '候车 · ' + stations[s.trip.to] : 'SAKURA LINE'}</small><b>${label}</b></div>`
      : ''
  })
  $('trip').style.setProperty('--done', trip && r.travel ? (1 - r.timer / r.duration) * 100 + '%' : '0%')
  change(
    'outing',
    modal
      ? [
          s.panel,
          s.panel === 'trail-guide' ? s.region + '/' + s.skyMode + '/' + Math.floor(s.minute) : '',
          s.terminalVenue?.id,
          s.townAction,
          s.millGate,
          s.destination,
          ...s.cart,
          p.yen,
          p.orders,
          p.rides,
          ...p.bag,
          p.sips,
          p.aobaTea,
          p.hillTune,
          p.flowers,
          p.town.books,
          p.town.bath,
          p.town.bell,
          p.town.best,
          s.outingGame?.page,
          s.outingGame?.fog,
          s.outingGame?.playing,
          s.outingGame?.stop,
          s.outingGame?.notes,
          p.postcard?.phase,
          p.postcard?.line,
          p.postcard?.spot,
          p.postcard?.minute,
          p.postcard?.weather,
          s.room?.kind === 'post' ? s.near?.id : '',
          p['vase' + s.room?.id],
          s.item?.id,
        ].join()
      : '',
    (key) => {
      const el = $('outing')
      el.classList.toggle('open', !!key)
      document.body.toggleAttribute('data-outing', !!key)
      $('overlay').classList.toggle('paperPanel', !!key)
      if (!key) return
      const keep = el.dataset.page === s.panel
      const top = keep ? el.scrollTop : 0
      el.dataset.page = s.panel
      el.innerHTML =
        `<button data-do="close" class="close" aria-label="关闭">${icon('x')}</button>` +
        (s.panel === 'trail-guide'
          ? trailGuide(s)
          : s.panel === 'railmap'
            ? railMap(s)
            : s.panel === 'town-venue'
              ? terminalVisit(s, icon)
              : s.panel === 'venue'
                ? venue(s, icon)
                : s.panel === 'shop'
                  ? storeFront(s)
                  : s.panel === 'pass'
                    ? route(s)
                    : s.panel === 'pocket'
                      ? bag(s)
                      : receipt(s))
      el.scrollTop = top
    },
  )
}
