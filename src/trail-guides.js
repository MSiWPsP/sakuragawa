import {
  action,
  at,
  box,
  canvas,
  collider,
  detail,
  effects,
  glowMat,
  label,
  pi,
  plane,
  texture,
} from './kit.js'
import { clockText } from './climate.js'

let sharedClock
function clock() {
  if (sharedClock) return sharedClock
  // Share a single small texture across the streamed stations. No animated meshes
  // or per-frame uploads; the same town clock keeps time on both lines.
  const image = canvas(128, 128, () => {})
  const ctx = image.getContext('2d')
  const map = texture(image)
  const material = glowMat(0.12, 0.6, { map, alphaTest: 0.45 })
  material.userData.nocast = true
  let last = -1
  function update(s) {
    const minute = Math.floor(s.minute)
    if (minute === last) return
    last = minute
    const hand = (turn, length, width, tint, start = 0) => {
      const a = turn * 2 * pi - pi / 2
      ctx.beginPath()
      ctx.moveTo(64 + Math.cos(a) * start, 64 + Math.sin(a) * start)
      ctx.lineTo(64 + Math.cos(a) * length, 64 + Math.sin(a) * length)
      ctx.strokeStyle = tint
      ctx.lineWidth = width
      ctx.lineCap = 'round'
      ctx.stroke()
    }
    const disc = (r, tint) => {
      ctx.beginPath()
      ctx.arc(64, 64, r, 0, 2 * pi)
      ctx.fillStyle = tint
      ctx.fill()
    }
    ctx.clearRect(0, 0, 128, 128)
    disc(63, '#394c50')
    disc(57, '#c5935f')
    disc(53, '#fff4d6')
    for (let i = 0; i < 12; i++) hand(i / 12, 47, i % 3 ? 2 : 4, '#435556', i % 3 ? 42 : 38)
    hand((minute % 720) / 720, 27, 7, '#344752')
    hand((minute % 60) / 60, 40, 4, '#a2483d')
    disc(4, '#344752')
    map.needsUpdate = true
  }
  update({ minute: 930 })
  effects.push((s) => {
    if (!s.express && s.mode === 'walk' && [0, 3, 4].includes(s.region)) update(s)
  })
  sharedClock = material
  return material
}

const boards = { 0: [12.25, 10.9], 3: [14.65, 7.4], 4: [13.8, 8.5] }
export function stationGuideNear(line, x, z) {
  const [px, pz] = boards[line] || boards[0]
  return Math.hypot(x - px + 0.67, z - pz) < 1.42
}
export function stationGuideFits(line, x, z) {
  const [px, pz] = boards[line] || boards[0]
  return Math.abs(x - px) > 0.32 || Math.abs(z - pz) > 0.75
}
export function buildTrailBoard(line) {
  const [x, z] = boards[line]
  at(x, 0, z, -pi / 2, () => {
    const ink = '#34615c',
      wood = '#825647',
      ivory = '#fff6da'
    for (const k of [-1, 1]) box(k * 0.53, 0.93, 0, 0.105, 1.86, 0.125, wood)
    box(0, 1.46, 0.031, 1.27, 0.67, 0.1, ink, detail)
    box(0, 1.83, 0.037, 1.43, 0.11, 0.43, wood, detail)
    plane(0, 1.56, 0.083, 1.14, 0.29, label('散策案内', null, ivory, 3.92, { font: 'serif' }))
    plane(
      0,
      1.29,
      0.086,
      1.14,
      0.13,
      label(line === 3 ? 'SHICHIRI' : line === 4 ? 'INAHOHARA' : 'SAKURAGAWA', null, ivory, 8.75),
    )
    box(0, 1.99, 0.04, 0.105, 0.3, 0.095, wood)
    plane(0, 2.25, 0.093, 0.58, 0.58, clock())
    if (!line) {
      collider(0, 0, 1.19, 0.19)
      action(0, 0.68, 1.42, 'trail-guide', '看车站散步指南')
    }
  })
}

const trails = {
  0: {
    title: '樱川町散步指南',
    code: 'SAKURAGAWA · STATION GUIDE',
    routes: [
      ['河岸到海边', '花见桥 → 西岸步道 → 河岸小亭 → 北桥 → 海岸通。雨天沿途有檐可避雨。'],
      ['街坊和车站', '旧书店 → 钱汤；换乘到花见坂，游戏厅旁的双坡道上有展望亭。'],
      ['坐车去外镇', '从镇南围墙的青叶村指路牌沿护栏走进青叶村，两座果摊之间是共同卖店的入口，店里可以试泡新茶和焙茶。站台可选七里海岸或稻穗原；若想寄照片，先在樱川邮局领一张空白卡。'],
    ],
  },
  3: {
    title: '七里海岸散步指南',
    code: 'S04 · SHICHIRI',
    routes: [
      ['街坊', '站台朝屋子一侧走，沿站前街去旧船具屋和渔协值班所。'],
      ['海风环线', '北道口 → 海堤 → 白沙滩 → 南道口 → 站台。过轨只走有栏杆的两个道口。北道口以北可沿沙径走到旧栈桥看红帆。'],
      ['找一张好照片', '灯塔脚下、白沙滩、海边道口都有取景点。'],
    ],
  },
  4: {
    title: '稻穗原散步指南',
    code: 'S05 · INAHOHARA',
    routes: [
      ['先到碾米房', '从站台向北，再往仓街方向走，穗风精米所门口有木牌。'],
      ['田边环线', '北道口 → 西侧田埂 → 稻穗广播室 → 夕穗集会所 → 南道口。'],
      ['留点时间坐坐', '可以调广播、听风铃，或到鸟居和风车丘取景。穿过鸟居再向西，田边候亭可以坐下。'],
    ],
  },
}
const rainyStops = {
  0: '可到旧书店、海岸汤或河岸小亭避雨。',
  3: '海堤是露天路。可以先去旧船具屋或渔协值班所。',
  4: '田埂是露天路。可以先去精米所、广播室、集会所或鸟居外的田边候亭。',
}
export function trailGuide(s) {
  const g = trails[s.region] || trails[0]
  const rainy = s.skyMode === 'rain' || s.skyMode === 'storm'
  const weather = {
    sun: '晴天',
    rain: '小雨',
    storm: '雷雨',
    clearing: '雨后',
  }[s.skyMode]
  return `<div class="pad trailGuide"><small>${g.code}</small><h1>${g.title}</h1>
  <p class="trailWeather"><b>站钟 <time>${clockText(s.minute)}</time> · ${weather || '晴天'}</b>${rainy ? ` <span>${rainyStops[s.region] || rainyStops[0]}</span>` : ''}</p>
  <ol>${g.routes.map(([title, desc]) => `<li><b>${title}</b><p>${desc}</p></li>`).join('')}</ol>
  <button class="go" data-do="map">查看${s.region ? '区域' : '小镇'}地图　→</button>
  <button class="textBtn" data-do="close">继续散步</button></div>`
}
