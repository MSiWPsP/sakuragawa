import * as T from 'three'
import { total, count } from './journey.js'
import {
  at,
  box,
  tube,
  oval,
  plane,
  triangle,
  rod,
  ring,
  pi,
  TAU,
  sin,
  cos,
  collider,
  painted,
  label,
  lettering,
  lit,
  detail,
  glowMat,
  decal,
  effects,
} from './kit.js'

// All packages and shelf cards share an atlas so hundreds of products can
// be drawn in the same batch. Each design is generated here, including type.
const paper = '#fffbed',
  jade = '#007767',
  orange = '#ff812d',
  steel = '#b5bfc1',
  black = '#283341',
  red = '#d93436',
  wood = '#d3a673'
const fixture = glowMat(0.31, 0.41),
  foods = glowMat(0.41, 0.53)
fixture.userData.nocast = foods.userData.nocast = true
const inks = ['#cc343b', '#285779', '#389278', '#f18424', '#884b3a', '#da6491', '#4174bd', '#82a03e']
const titles = [
  ['特製コーラ', '深煎珈琲', '緑 茶', 'みかん', 'カフェラテ', '白 桃', '天然水', '抹 茶'],
  ['りんご', '炭酸水', '麦 茶', 'レモン', '黒 烏 龍', '桜ソーダ', 'スポーツ', '生 茶'],
  ['ポテト', 'のり塩', 'うすしお', 'チーズ', 'チョコ', '苺ミルク', '塩せんべい', '抹茶もち'],
  ['旨 辛', '海 鮮', '塩らーめん', 'カレー', '醤 油', '博 多', '魚 介', 'そ ば'],
  ['おむすび', 'サンド', 'お弁当', '緑茶', '新商品', '特価', 'お買得', '新発売'],
  ['幕の内', '焼き鮭', 'とんかつ', '鶏そぼろ', '唐揚げ', 'お花見', '生姜焼き', '牛めし'],
  ['紅 鮭', 'ツナマヨ', '昆 布', '焼たらこ', 'おかか', '桜ごはん', '塩むすび', '高 菜'],
  ['牛 乳', 'ミルク', '豆 乳', 'バナナ', '珈 琲', 'いちご', '低脂肪', '抹茶ラテ'],
]
const prices = [148, 238, 498, 128, 178, 108, 158, 198]
const goods = painted(
  'haru-packages',
  2048,
  2048,
  (c) => {
    const rect = (x, y, w, h, col) => {
      c.fillStyle = col
      c.fillRect(x, y, w, h)
    }
    const dot = (x, y, w, h, col, a = 0) => {
      c.beginPath()
      c.ellipse(x, y, w, h, a, 0, TAU)
      c.fillStyle = col
      c.fill()
    }
    const text = (s, y, size, col = paper, w = 208, x = 128) =>
      lettering(c, s, x, y, size, col, 900, 'jp', w)
    for (let row = 0; row < 8; row++)
      for (let i = 0; i < 8; i++) {
        c.save()
        c.translate(i * 256, row * 256)
        c.beginPath()
        c.rect(0, 0, 256, 256)
        c.clip()
        const color = inks[i],
          title = titles[row][i]
        rect(0, 0, 256, 256, paper)
        if (row === 4) {
          rect(0, 0, 256, 56, i < 4 ? jade : red)
          text(title, 26, 48, paper)
          text('はるマート', 82, 32, black)
          text('¥' + prices[i], 151, 97, i < 4 ? black : red)
          rect(16, 204, 224, 3, color)
          text('税込 ' + Math.floor(prices[i] * 1.08) + ' 円', 231, 34, black)
        } else if (row === 6) {
          rect(0, 8, 256, 34, color)
          text('手巻 おむすび', 24, 24, paper)
          text(title, 104, 65, black)
          text('国産米使用', 155, 27, color)
          text((i === 5 ? '168' : '148') + '円', 196, 32, black)
          for (let j = 0; j < 36; j++) rect(28 + j * 5.54, 220, 1 + (j % 4), 24, black)
        } else if (row === 5) {
          rect(0, 0, 256, 256, '#231c25')
          rect(5, 4, 246, 248, '#6d3133')
          rect(10, 11, 126, 231, '#fff9e8')
          for (let j = 0; j < 92; j++)
            dot(18 + ((j * 39) % 109), 18 + ((j * 17) % 213), 4, 2, '#e4e0c9', j)
          dot(72, 123, 17, 19, '#a62936')
          for (let j = 0; j < 6; j++) {
            const x = 164 + (j % 2) * 47,
              y = 42 + Math.floor(j / 2) * 75
            dot(
              x,
              y,
              25,
              34,
              ['#eda33a', '#79ab3c', '#de7137', '#d94b2d', '#b35922', '#faa83f'][(i + j) % 6],
              j * 0.3,
            )
            dot(x + 7, y - 8, 12, 16, '#fff99f66', j)
          }
          rect(138, 182, 112, 62, paper)
          text(title, 201, 22, black, 103, 194)
          text('498円', 228, 23, black, 100, 194)
        } else {
          const bag = row === 2 || row === 3
          const side = row < 2 ? 154 : 212
          rect(0, 0, 256, 256, color)
          dot(62, 27, 170, 81, '#ffffff24', -0.32)
          dot(182, 232, 208, 64, row === 7 ? paper : '#ffcf6050', -0.19)
          rect(0, 5, 256, 6, paper)
          rect(0, 238, 256, 4, '#f8ce6d')
          text('HARU  ◆  SELECT', 32, 17, paper, side)
          if (bag) {
            dot(131, 88, 112, 42, paper, -0.08)
            text(title, 88, 46, color, 187)
            for (let j = 0; j < 8; j++) {
              const x = 52 + j * 23,
                y = 168 + 23 * cos(j * 3.7)
              dot(x, y, 24, 35, '#884624', j)
              dot(x - 2, y - 4, 23, 33, i === 4 ? '#ae6e3a' : '#ffd079', j)
              dot(x - 3, y - 8, 19, 28, i === 4 ? '#6e3329' : '#ffea98', j)
            }
            text(row === 3 ? '熱湯 3分' : '香ばしい仕上げ', 226, 18, paper, 180)
          } else {
            dot(128, 115, side * 0.55, 61, paper)
            text(title, 108, 45, color, side * 0.92)
            text(row === 7 ? 'HOKKAIDO' : 'はるの味', 143, 18, black, side * 0.82)
            for (let j = 0; j < 5; j++) {
              const a = (j * TAU) / 5
              dot(128 + 19 * sin(a), 202 - 19 * cos(a), 12, 19, '#fff8da', a)
            }
            dot(128, 202, 8, 8, orange)
          }
          const g = c.createLinearGradient(0, 0, 256, 0)
          for (let [p, v] of [
            [0, '#26162145'],
            [0.16, '#ffffff35'],
            [0.27, '#ffffff00'],
            [0.78, '#200d1b09'],
            [0.89, '#ffffff42'],
            [1, '#19032739'],
          ])
            g.addColorStop(p, v)
          c.fillStyle = g
          c.fillRect(0, 0, 256, 256)
        }
        c.restore()
      }
  },
  0.44,
  0.54,
)
const card = (x, y, z, w, h, tile, rx = 0) => decal(x, y, z, w, h, goods, tile, 8, 8, rx)
const wrap = new T.LatheGeometry([new T.Vector2(1, -0.5), new T.Vector2(1, 0.5)], 14, -pi, TAU)
for (let j = 0; j < wrap.attributes.uv.count; j++) {
  const uv = wrap.attributes.uv
  uv.setX(j, T.MathUtils.clamp((uv.getX(j) - 0.5) * 1.94 + 0.5, 0, 1))
}
const glass = new T.MeshBasicMaterial({
  transparent: true,
  opacity: 0.085,
  depthWrite: false,
  vertexColors: true,
})
glass.userData.nocast = true
const sign = (x, y, z, w, h, txt, bg = jade, fg = paper) =>
  plane(x, y, z, w, h, label(txt, bg, fg, w / h, { size: 0.67, light: 0.42, night: 0.59 }))
const display = (x, y, z, w, h, d, col = paper) => box(x, y, z, w, h, d, col, fixture)
function drink(x, y, z, i, bottle, opened = false) {
  const r = 0.049 + (i % 3) * 0.003,
    h = bottle ? 0.237 : 0.204
  const fluid = ['#a54329', '#bee5eb', '#9caa46', '#fca832', '#7d4731', '#fe9fbc', '#a4dbdd', '#aaca76'][
    i
  ]
  tube(x, y + h / 2, z, r, h, bottle ? fluid : steel, r, 10, foods)
  decal(
    x,
    y + h * 0.48,
    z,
    r + 0.003,
    h * 0.84,
    goods,
    (bottle && i !== 2 ? 8 : 0) + i,
    8,
    8,
    0,
    0,
    0,
    wrap,
    r + 0.003,
  )
  if (bottle) {
    tube(x, y + h + 0.02, z, r, 0.043, fluid, 0.023, 10, foods)
    if (opened) {
      tube(x, y + h + 0.052, z, 0.021, 0.023, fluid, 0.021, 16, foods)
      tube(x, y + h + 0.064, z, 0.018, 0.003, i === 5 ? '#bd5363' : '#5b671f', 0.018, 16, foods)
      ring(x, y + h + 0.064, z, 0.021, 0.0034, '#fffbeb', fixture, pi / 2)
    } else tube(x, y + h + 0.056, z, 0.025, 0.031, i % 3 === 0 ? inks[i] : paper, 0.025, 10, fixture)
  } else {
    tube(x, y + h + 0.003, z, r + 0.001, 0.009, steel, r + 0.001, 10, fixture)
    if (opened) {
      oval(x, y + h + 0.008, z + 0.027, 0.015, 0.0015, 0.011, black, fixture)
      ring(x, y + h + 0.011, z - 0.009, 0.012, 0.004, paper, fixture, pi / 2)
    }
  }
}
function rice(x, y, z, i) {
  const nori = i === 5 ? '#eba8a5' : '#202832',
    w = 0.09,
    h = 0.181
  for (let k of [-1, 1]) {
    const a = [x - w, y, z + 0.051 * k],
      b = [x + w, y, z + 0.051 * k],
      c = [x, y + h, z + 0.051 * k]
    triangle(a, b, c, nori, foods)
    triangle(c, b, a, nori, foods)
    box(
      x + k * w * 0.5,
      y + h * 0.48,
      z,
      0.018,
      h * 1.12,
      0.101,
      i === 5 ? '#f6cbc0' : nori,
      foods,
      0,
      0,
      k * 0.459,
    )
  }
  tube(x, y + h * 0.96, z, 0.012, 0.103, red, 0.012, 6, foods, pi / 2)
  card(x, y + 0.066, z + 0.053, 0.095, 0.097, 48 + i)
  display(x, y + 0.161, z + 0.053, 0.022, 0.022, 0.005, red)
}
function meal(x, y, z, i) {
  box(x, y + 0.03, z, 0.273, 0.059, 0.215, '#391f28', foods)
  box(x, y + 0.062, z, 0.276, 0.011, 0.219, '#e0d4bc', foods)
  card(x, y + 0.07, z, 0.266, 0.212, 40 + i, -pi / 2)
  card(x, y + 0.032, z + 0.109, 0.121, 0.047, 32 + 2)
}
function chips(x, y, z, i) {
  const w = 0.158,
    h = 0.233
  box(x, y + h * 0.5, z, w, h - 0.013, 0.091, inks[i], foods)
  card(x, y + h * 0.5, z + 0.047, w, h, 16 + i)
  for (let s of [-1, 1])
    box(x, y + h * 0.5 + s * h * 0.475, z + 0.014, w + 0.011, 0.015, 0.072, inks[i], foods)
}
function cup(x, y, z, i) {
  tube(x, y + 0.09, z, 0.069, 0.18, paper, 0.085, 10, foods)
  card(x, y + 0.091, z + 0.087, 0.144, 0.166, 24 + i, 0.074)
  tube(x, y + 0.181, z, 0.09, 0.01, inks[i], 0.09, 12, foods)
}
function trim(y, z, w, n, seed) {
  display(0, y - 0.021, z - 0.016, w, 0.049, 0.048, steel)
  display(0, y + 0.005, z + 0.006, w, 0.013, 0.014, paper)
  for (let i = 0; i < n; i++)
    card(w * ((i + 0.5) / n - 0.5), y - 0.014, z + 0.012, 0.138, 0.062, 32 + seed)
}
function milk(x, y, z, k) {
  display(x, y + 0.106, z, 0.112, 0.212, 0.114)
  card(x, y + 0.106, z + 0.059, 0.112, 0.211, 56 + k)
  for (const s of [-1, 1])
    box(x, y + 0.236, z + s * 0.029, 0.113, 0.012, 0.078, paper, fixture, 0.69 * s)
  display(x, y + 0.27, z, 0.113, 0.023, 0.011, inks[k])
}

// The held models use the exact same packaging atlas and shapes as the shelves.
export function packageModel({ type, variant }, opened = false) {
  if (type === 'drink') drink(0, 0, 0, variant, variant !== 1, opened)
  else {
    ;({ rice, meal, milk, chips })[type](0, 0, 0, variant)
    if (opened && type === 'milk') {
      rod([0, 0.211, 0.046], [0, 0.304, 0.046], 0.006, paper)
      rod([0, 0.304, 0.046], [0, 0.318, 0.091], 0.006, paper)
    }
  }
}
function cabinet(x, mode) {
  // The open chilled-food bays sit between glass-fronted beverage cases.
  at(x, 0, -6.82, 0, () => {
    const w = 2.252,
      drinks = mode === 0 || mode === 3
    display(0, 1.284, 0.152, w, 2.51, 0.246, '#4b555e')
    display(0, 1.362, 0.282, w - 0.07, 2.11, 0.011, drinks ? '#acc5c9' : '#efddc6')
    display(0, 0.178, 0.386, w, 0.252, 0.18, '#667278')
    for (let i = 0; i < 5; i++) display(0, 0.109 + i * 0.032, 0.482, w - 0.103, 0.012, 0.009, black)
    for (let s of [-1, 1]) display(s * (w / 2 - 0.027), 1.31, 0.352, 0.053, 2.47, 0.301, steel)
    const rows = drinks ? 5 : 6
    for (let j = 0; j < rows; j++) {
      const y = 0.325 + j * (drinks ? 0.387 : 0.324)
      display(0, y - 0.031, 0.41, w - 0.04, 0.043, 0.286, paper)
      trim(y, 0.568, w, 7, drinks ? 3 : (mode === 1 ? j > 2 : j > 3) ? 0 : 2)
      for (let i = 0; i < (drinks ? 15 : 9); i++) {
        const k = (Math.floor(i / 3) + j * 3 + mode) % 8
        if (mode === 3 && j < 2) milk((i - 7) * 0.139, y, 0.425, k)
        else if (drinks) drink((i - 7) * 0.139, y, 0.425, k, j !== 1)
        else if (mode === 1 ? j > 2 : j > 3) rice((i - 4) * 0.224, y, 0.449, k)
        else if (i < 7) {
          const px = (i - 3) * 0.303
          meal(px, y, 0.441, k)
          if ((j + i) % 3 !== 0) meal(px, y + 0.077, 0.441, k)
        }
      }
    }
    if (drinks)
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 0.74
        box(x, 1.301, 0.603, 0.731, 2.004, 0.014, '#98ddf8', glass)
        display(x - 0.37, 1.316, 0.607, 0.032, 2.04, 0.027, black)
        display(x + 0.29, 1.216, 0.65, 0.028, 0.634, 0.045, steel)
        for (let y of [0.927, 1.522]) display(x + 0.29, y, 0.624, 0.032, 0.048, 0.07, steel)
      }
    display(0, 2.422, 0.421, w, 0.271, 0.437, steel)
    sign(
      0,
      2.423,
      0.643,
      w - 0.039,
      0.216,
      ['ドリンク  /  DRINKS', 'おむすび  /  お弁当', 'お惣菜  /  おにぎり', 'お茶  /  MILK'][mode],
      ['#227984', '#9b4830', '#c55632', '#1a746c'][mode],
    )
    box(0, 2.281, 0.569, w - 0.112, 0.033, 0.056, '#fffee3', lit)
    collider(0, 0.33, w, 0.64, 'cold case')
  })
}
function shelf(x, z, w, kind) {
  at(x, 0, z, 0, () => {
    const h = kind === 0 ? 1.33 : 1.617
    display(0, h / 2 + 0.06, 0, w, h, 0.09, '#d7cbc1')
    display(0, 0.124, 0, w, 0.163, 0.86, '#8a8179')
    for (let side of [-1, 1]) {
      at(0, 0, 0, side === 1 ? 0 : pi, () => {
        for (let j = 0; j < (kind === 0 ? 4 : 5); j++) {
          const y = 0.229 + 0.306 * j
          display(0, y - 0.036, 0.236, w, 0.041, 0.415, paper)
          trim(y, 0.457, w, Math.floor(w / 0.34), kind === 0 ? (j < 2 ? 2 : 0) : kind === 1 ? 6 : 3)
          const type =
            kind === 0
              ? j < 2
                ? 'meal'
                : 'rice'
              : kind === 1
                ? j % 3 === 0
                  ? 'cup'
                  : 'bag'
                : j % 2
                  ? 'bag'
                  : 'drink'
          const n = Math.floor(
            (w - 0.091) / { meal: 0.304, rice: 0.208, bag: 0.179, cup: 0.197, drink: 0.138 }[type],
          )
          for (let i = 0; i < n; i++) {
            let k = (Math.floor(i / 3) + j * 2 + kind + (side > 0 ? 0 : 4)) % 8
            const px = (w - 0.088) * ((i + 0.5) / n - 0.5)
            if (i === n - 1 && j % 3 === 0) continue
            if (type === 'rice') {
              rice(px, y, 0.365, k)
              rice(px, y, 0.172, k)
            } else if (type === 'meal') {
              meal(px, y, 0.306, k)
              if (i % 3 !== 1) meal(px, y + 0.076, 0.306, k)
            } else if (type === 'bag') {
              chips(px, y, 0.338, k)
              display(px, y + 0.092, 0.175, 0.148, 0.18, 0.168, inks[k])
            } else if (type === 'cup') cup(px, y, 0.321, k)
            else drink(px, y, 0.354, k, false)
          }
        }
        display(0, h + 0.017, 0.21, w, 0.041, 0.419, steel)
        sign(
          0,
          h + 0.099,
          0.406,
          w - 0.069,
          0.144,
          ['おむすび ・ お弁当', ' お菓子 ・ カップ麺', '飲料 ・ おやつ'][kind],
          kind === 0 ? '#b94c38' : jade,
        )
        for (let s of [-1, 1]) display(s * (w * 0.5 - 0.018), h * 0.52, 0.036, 0.048, h, 0.103, steel)
      })
      at(side * (w * 0.5 + 0.01), 0, 0, (side * pi) / 2, () => {
        display(0, h / 2 + 0.046, 0, 0.88, h, 0.041, wood)
        plane(0, h * 0.63, 0.026, 0.702, 0.792, promo(kind))
        display(0, 0.299, 0.022, 0.87, 0.027, 0.022, steel)
      })
    }
    collider(0, 0, w + 0.033, 0.937, 'shelf')
  })
}
function promo(i) {
  return painted(
    'haru-promo' + i,
    512,
    600,
    (c, w, h) => {
      const bg = ['#dd5781', '#bc3526', '#157461', '#263954'][i]
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      const dot = (x, y, r, ink) => {
        c.fillStyle = ink
        c.beginPath()
        c.arc(x, y, r, 0, TAU)
        c.fill()
      }
      for (let j = 0; j < 14; j++)
        dot(
          23 + (483 * ((j * 31) % 23)) / 23,
          117 + (365 * ((j * 41) % 19)) / 19,
          19 + (j % 4) * 12,
          '#fff7dc23',
        )
      c.fillStyle = paper
      c.fillRect(11, 12, w - 22, 58)
      lettering(c, ['春 の 限 定', 'できたて', 'お 得 な', '挽きたて'][i], 256, 43, 38, bg)
      lettering(
        c,
        ['桜おむすび', '揚げチキン', 'お茶フェア', '珈 琲'][i],
        256,
        132,
        76,
        paper,
        900,
        'jp',
        465,
      )
      dot(256, 314, 124, '#ffedc7')
      if (i === 0) {
        c.beginPath()
        c.lineJoin = 'round'
        c.lineWidth = 64
        c.moveTo(256, 240)
        c.lineTo(155, 365)
        c.lineTo(357, 365)
        c.closePath()
        c.fillStyle = c.strokeStyle = '#ffc6c1'
        c.fill()
        c.stroke()
        c.fillStyle = '#242c39'
        c.fillRect(202, 305, 108, 93)
        for (let j = 0; j < 5; j++)
          dot(256 + 18 * sin(j * 1.257), 274 + 18 * cos(j * 1.257), 15, '#de467a')
        dot(256, 273, 7, '#ffe481')
      } else if (i === 1) {
        for (let j = 0; j < 75; j++)
          dot(
            160 + ((j * 37) % 185),
            241 + ((j * 23) % 142),
            22 + (j % 17),
            ['#ec8724', '#e56e14', '#f9a933'][j % 3],
          )
      } else if (i === 2) {
        for (let j = 0; j < 3; j++) {
          const x = 132 + j * 89
          c.fillStyle = ['#99a334', '#498671', '#cc9d32'][j]
          c.fillRect(x, 240, 72, 153)
          c.fillStyle = paper
          c.fillRect(x + 14, 217, 44, 23)
          lettering(c, '茶', x + 36, 311, 48, paper)
        }
      } else {
        dot(352, 312, 55, '#fcfbf7')
        dot(352, 312, 31, '#d6af84')
        dot(245, 313, 111, '#fcfbf7')
        dot(245, 313, 96, '#72351d')
        dot(248, 313, 89, '#49251c')
      }
      lettering(c, ['168 円', '198 円', '2本で 250 円', '120 円'][i], 256, 493, 73, '#fff4a1')
      lettering(c, 'はるマート   |   HARU MART', 256, 566, 27, paper)
    },
    0.35,
    0.56,
  )
}

function checkout() {
  at(-2.59, 0, -1.67, pi / 2, () => {
    const width = 2.92
    display(0, 0.515, 0, width, 0.96, 0.756, wood)
    display(0, 1.002, 0, width + 0.086, 0.074, 0.878, '#f8ede0')
    display(0, 0.872, 0.389, width, 0.078, 0.027, jade)
    display(0, 0.162, 0.389, width, 0.082, 0.032, black)
    for (let j = -7; j <= 7; j++) display(0.192 * j, 0.527, 0.386, 0.012, 0.599, 0.013, '#b88861')
    for (let k = 0; k < 3; k++) plane((k - 1) * 0.751, 0.496, 0.399, 0.47, 0.55, promo(k))
    collider(0, 0, width, 0.884, 'cashier')
    // Two display screens, scanner, payment terminal, change tray and receipt.
    display(-0.472, 1.071, -0.092, 0.491, 0.054, 0.428, black)
    display(-0.494, 1.163, -0.204, 0.079, 0.157, 0.059, black)
    box(-0.494, 1.257, -0.127, 0.392, 0.242, 0.052, black, fixture, 0.14)
    plane(
      -0.494,
      1.254,
      -0.087,
      0.348,
      0.214,
      painted(
        'pos',
        528,
        325,
        (c, w, h) => {
          c.fillStyle = '#e1f6ed'
          c.fillRect(0, 0, w, h)
          c.fillStyle = jade
          c.fillRect(0, 0, w, 63)
          lettering(c, 'はるマート     桜川駅前店', 264, 31, 35, paper)
          lettering(c, 'いらっしゃいませ', 264, 145, 48, black)
          lettering(c, '合 計            ¥ 0', 263, 261, 51, jade)
        },
        0.67,
        0.87,
      ),
      0xffffff,
      0,
      0.14,
    )
    const screen = painted('pos').map
    let last = ''
    effects.push((s) => {
      const paid = s.t - s.paidAt < 5 && s.pocket.receipt && !count(s.cart)
      const cart = paid ? s.pocket.receipt.cart : s.cart
      const amount = total(cart)
      const msg = paid
        ? 'お支払い済み'
        : amount
          ? 'お買い上げ　' + count(cart) + ' 点'
          : 'いらっしゃいませ'
      if (last === msg + amount) return
      last = msg + amount
      const c = screen.image.getContext('2d')
      c.fillStyle = '#e1f6ed'
      c.fillRect(0, 63, 528, 262)
      lettering(c, msg, 264, 145, 48, black)
      lettering(c, '合 計       ¥ ' + amount, 263, 261, 51, jade)
      screen.needsUpdate = true
    })
    display(-0.494, 1.254, -0.168, 0.374, 0.223, 0.018, '#525d65')
    box(-0.004, 1.145, 0.253, 0.149, 0.185, 0.111, black, fixture, -0.42)
    box(-0.004, 1.156, 0.311, 0.122, 0.142, 0.018, '#84cec9', lit, -0.42)
    display(-0.435, 1.051, 0.288, 0.309, 0.023, 0.178, '#2b9b87')
    display(-0.808, 1.139, -0.151, 0.171, 0.206, 0.235, steel)
    display(-0.814, 1.28, -0.111, 0.132, 0.1, 0.012, paper)
    for (let j = 0; j < 5; j++) display(-0.814, 1.245 + j * 0.015, -0.102, 0.095, 0.004, 0.005, black)
    display(0.2, 1.123, -0.071, 0.095, 0.171, 0.149, black)
    box(0.2, 1.225, -0.05, 0.091, 0.084, 0.245, steel, fixture, 0.24)
    // Heated glass case with wire racks and individual fried items.
    at(0.925, 1.051, 0, 0, () => {
      display(0, 0.47, 0, 0.979, 0.949, 0.046, '#b6733d')
      for (let s of [-1, 1]) display(0.46 * s, 0.456, 0.189, 0.041, 0.904, 0.446, '#544442')
      for (let k = 0; k < 3; k++) {
        const y = 0.093 + k * 0.259
        display(0, y, 0.202, 0.919, 0.032, 0.379, steel)
        for (let n = 0; n < 12; n++)
          display(n * 0.072 - 0.397, y + 0.023, 0.208, 0.009, 0.009, 0.342, paper)
        for (let j = -2; j <= 2; j++) {
          const x = j * 0.17
          if (k === 1) rod([x, y + 0.03, 0.016], [x, y + 0.041, 0.413], 0.009, paper, 0.009, detail, 5)
          oval(
            x,
            y + 0.093,
            0.174,
            0.071,
            0.063,
            0.132,
            k === 2 ? '#f7b149' : '#d6812e',
            foods,
            0,
            j * 0.088,
          )
          for (let i = 0; i < 4; i++)
            oval(
              x + sin(i * 4) * 0.04,
              y + 0.136,
              0.081 + i * 0.068,
              0.036,
              0.027,
              0.048,
              i % 2 ? '#e18929' : '#ffc459',
              foods,
            )
        }
        sign(
          0,
          y - 0.005,
          0.424,
          0.863,
          0.073,
          ['フランク    148円', '焼き鳥    138円', 'からあげ    198円'][k],
          red,
        )
      }
      box(0, 0.431, 0.394, 0.89, 0.773, 0.009, '#ffdf8b', glass)
      display(0, 0.867, 0.187, 0.976, 0.13, 0.472, '#873c21')
      sign(0, 0.864, 0.43, 0.949, 0.113, 'できたて   HOT SNACKS', '#a83315')
      box(0, 0.792, 0.225, 0.843, 0.016, 0.078, '#ffe3a4', lit)
    })
    // A bean hopper, cup recess and dispensers.
    at(-1.188, 1.047, -0.018, 0, () => {
      display(0, 0.318, 0, 0.472, 0.632, 0.499, black)
      display(0, 0.363, 0.251, 0.408, 0.413, 0.01, '#152233')
      display(0, 0.044, 0.308, 0.417, 0.048, 0.127, steel)
      tube(0, 0.144, 0.31, 0.065, 0.156, paper, 0.082, 12, fixture)
      display(0, 0.348, 0.288, 0.045, 0.087, 0.082, steel)
      for (let k = -1; k < 2; k++)
        tube(k * 0.114, 0.47, 0.268, 0.036, 0.027, '#89f6d3', 0.036, 12, lit, pi / 2)
      sign(0, 0.59, 0.255, 0.411, 0.071, 'HARU COFFEE', '#583627')
      tube(0, 0.746, 0, 0.137, 0.227, '#513a2d', 0.174, 14, foods)
      tube(0, 0.869, 0, 0.182, 0.034, black, 0.182, 14, fixture)
    })
    for (let x of [-0.61, 0.04]) rod([x, 2.817, 0.06], [x, 3.17, 0.06], 0.008, black)
    sign(-0.29, 2.613, 0.16, 1.183, 0.351, '①  レジ  /  CASHIER')
    display(-0.29, 2.62, 0.123, 1.226, 0.388, 0.061, paper)
  })
  at(-4.525, 0, -1.796, pi / 2, serviceWall)
}

function serviceWall() {
  display(0, 1.36, 0, 3.453, 2.64, 0.227, '#ccdad7')
  display(0, 2.479, 0.164, 3.418, 0.354, 0.158)
  sign(0, 2.484, 0.249, 3.348, 0.249, '宅配便   ・   公共料金   ・   チケット', '#365454')
  display(0, 2.336, 0.247, 3.349, 0.023, 0.01, orange)
  display(0, 0.908, 0.19, 3.412, 0.068, 0.332)
  for (let i = -2; i <= 2; i++) {
    display(i * 0.668, 0.49, 0.186, 0.658, 0.754, 0.21, '#cba684')
    display(i * 0.668, 0.755, 0.302, 0.142, 0.034, 0.028, steel)
  }
  // Keep the middle panel clear behind the clerk's face.
  for (let x of [-1.668, -0.794, 0.394, 1.668]) display(x, 1.614, 0.178, 0.043, 1.348, 0.266, paper)
  for (let i = -3; i <= 3; i++) display(-0.192 + i * 0.157, 1.617, 0.118, 0.005, 1.334, 0.006, '#acc7c3')
  display(-0.185, 2.001, 0.128, 1.074, 0.01, 0.009, jade)
  sign(-0.185, 2.122, 0.132, 1.04, 0.145, 'はるマート  桜川駅前店', '#ccdad7', jade)
  // Stacked bento warmers with door seals, keypads and digital timers.
  for (let j = 0; j < 2; j++) {
    const y = 1.171 + j * 0.441
    display(-1.232, y, 0.226, 0.771, 0.418, 0.211, steel)
    display(-1.301, y, 0.342, 0.594, 0.363, 0.039, black)
    display(-1.347, y, 0.365, 0.428, 0.262, 0.013, '#4c5a65')
    for (let i = -5; i <= 5; i++) display(-1.347, y + i * 0.022, 0.374, 0.412, 0.005, 0.005, '#38454e')
    display(-1.065, y, 0.382, 0.034, 0.302, 0.049, steel)
    display(-0.93, y, 0.342, 0.125, 0.36, 0.022, black)
    sign(-0.931, y + 0.126, 0.356, 0.109, 0.058, '0:00', '#12292e', '#84ffbc')
    for (let n = 0; n < 12; n++)
      display(
        -0.961 + (n % 2) * 0.061,
        y + 0.072 - Math.floor(n / 2) * 0.044,
        0.356,
        0.048,
        0.028,
        0.012,
        n > 9 ? orange : paper,
      )
  }
  display(-1.226, 1.871, 0.195, 0.85, 0.049, 0.322)
  sign(-1.227, 2.114, 0.149, 0.746, 0.156, 'お弁当 あたためます', '#b64c32')
  // Parcel counter. Leave spare cubbies and group waybills by service.
  for (let j = 0; j < 4; j++) {
    const y = 0.944 + j * 0.335
    if (j) display(1.021, y - 0.019, 0.187, 1.224, 0.038, 0.302)
    if (!j) {
      for (let k = 0; k < 10; k++) {
        const x = 0.504 + 0.112 * k
        display(
          x,
          y + 0.141,
          0.21,
          0.102,
          0.281,
          0.158,
          ['#507989', '#a4c9c0', '#dba97b'][Math.floor(k / 4)],
        )
        display(x, y + 0.188, 0.294, 0.072, 0.112, 0.009)
        display(x, y + 0.072, 0.294, 0.029, 0.028, 0.01, black)
      }
    } else {
      for (let k = 0; k < 3; k++) {
        if (k === 2 && j === 2) continue
        const x = 0.626 + k * 0.396,
          h = 0.173 + ((k * 3 + j) % 5) * 0.024
        display(x, y + h / 2, 0.212, 0.372, h, 0.19, (k + j) % 3 ? '#c59865' : '#e1bb85')
        display(x, y + h / 2, 0.311, 0.044, h, 0.008, '#986a43')
        display(x - 0.039, y + 0.096, 0.318, 0.2, 0.105, 0.007)
        display(x - 0.04, y + 0.13, 0.324, 0.197, 0.023, 0.006, j === 2 ? red : jade)
        for (let n = 0; n < 3; n++)
          display(x - 0.055, y + 0.062 + n * 0.021, 0.324, 0.133, 0.006, 0.005, black)
      }
    }
  }
}
export function interior() {
  for (let i = 0; i < 4; i++) cabinet((i - 1.5) * 2.299, i)
  shelf(2.338, -2.484, 2.692, 0)
  shelf(2.338, -4.668, 2.692, 1)
  shelf(-2.38, -4.668, 2.714, 2)
  checkout()
  // Ceiling tiles, recessed fixtures, air vents and aisle blades.
  for (let i = -7; i <= 7; i++) display(i * 0.603, 3.161, -3.367, 0.009, 0.009, 7.474, steel)
  for (let i = 0; i < 12; i++) display(0, 3.16, -i * 0.607, 9.61, 0.009, 0.01, steel)
  for (let x of [-2.27, 2.27]) {
    display(x, 3.13, -2.783, 0.88, 0.057, 0.779, paper)
    display(x, 3.096, -2.783, 0.693, 0.014, 0.611, '#b0ada6')
    for (let j = -5; j <= 5; j++) display(x, 3.085, -2.78 + j * 0.049, 0.65, 0.012, 0.019, paper)
  }
  for (let [x, z, i] of [
    [2.23, -2.22, 0],
    [3.47, -2.22, 2],
    [-2.19, -4.328, 1],
    [-0.99, -4.328, 3],
  ]) {
    for (let s of [-1, 1]) rod([x + s * 0.27, 2.602, z], [x + s * 0.27, 3.148, z], 0.005, steel)
    plane(x, 2.226, z, 0.717, 0.832, promo(i))
    plane(x, 2.226, z - 0.014, 0.717, 0.832, promo(i), 0xffffff, pi)
  }
  // Stack of nesting baskets beside the door.
  at(-1.412, 0, -0.511, 0, () => {
    collider(0, 0, 0.56, 0.425)
    for (let s of [-1, 1]) {
      display(0.222 * s, 0.214, 0, 0.03, 0.37, 0.338, steel)
      for (let i = 0; i < 8; i++) display(0, 0.204 + i * 0.047, s * 0.191, 0.562, 0.033, 0.034, jade)
      for (let i = -6; i <= 6; i++) display(i * 0.04, 0.423, s * 0.173, 0.014, 0.466, 0.015, '#49aa97')
      display(s * 0.26, 0.41, 0, 0.028, 0.471, 0.371, jade)
      display(s * 0.249, 0.678, 0, 0.025, 0.028, 0.413, black)
    }
    display(0, 0.598, 0, 0.475, 0.01, 0.32, jade)
  })
  sign(0, 2.908, -6.194, 4.01, 0.221, 'おいしい毎日を、あなたの街で。', paper, jade)
}
export function frontPosters() {
  for (let [x, i] of [
    [-3.112, 1],
    [-1.867, 3],
    [1.737, 0],
    [3.021, 2],
  ]) {
    const y = x < 0 ? 2.447 : 2.075
    plane(x, y, 0.132, 0.791, 0.916, promo(i))
    plane(x, y, 0.126, 0.791, 0.916, promo(i), 0xffffff, pi)
    display(x, y + 0.464, 0.132, 0.827, 0.026, 0.032, steel)
  }
  sign(4.08, 2.61, 0.148, 0.77, 0.321, 'ATM', red)
  sign(4.08, 2.233, 0.148, 0.771, 0.323, '24 OPEN', jade)
  for (let i = 0; i < 3; i++)
    sign(
      1.708 + i * 0.972,
      0.732,
      0.138,
      0.882,
      0.296,
      ['宅配便', '銀行 ATM', 'コピー'][i],
      i === 1 ? red : jade,
    )
  for (let x of [-4, -2, 0, 2, 4]) box(x, 3.115, 0.425, 1.67, 0.029, 0.072, '#fff7d5', lit)
}

export function drinkWindow(blue) {
  display(0, 1.47, 0.401, 1.037, 0.937, 0.013, '#dfebf3')
  for (let j = 0; j < 3; j++) {
    const y = 1.065 + j * 0.304
    display(0, y, 0.472, 1.01, 0.044, 0.098, steel)
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.123,
        tile = (i + j * 3 + (blue ? 5 : 0)) % 8
      const h = (i + j) % 3 === 0 ? 0.164 : 0.203
      tube(x, y + 0.027 + h * 0.5, 0.457, 0.048, h, paper, 0.047, 9, foods)
      decal(x, y + 0.027 + h * 0.5, 0.457, 0.05, h * 0.931, goods, tile, 8, 8, 0, 0, 0, wrap, 0.05)
      tube(x, y + h + 0.026, 0.457, 0.05, 0.007, steel, 0.05, 10, fixture)
      display(x, y - 0.008, 0.524, 0.068, 0.029, 0.014, black)
      display(x, y - 0.007, 0.533, 0.041, 0.014, 0.007, j === 0 ? '#ff8443' : '#48bafa')
      card(x, y + 0.027, 0.517, 0.069, 0.033, 35)
    }
  }
  box(0, 1.475, 0.547, 1.03, 0.94, 0.009, '#97c7fd', glass)
  for (let s of [-1, 1]) display(0.527 * s, 1.469, 0.461, 0.031, 0.959, 0.16, steel)
  sign(-0.17, 0.637, 0.403, 0.389, 0.139, '1000円札 OK', black)
  sign(-0.192, 0.456, 0.408, 0.446, 0.119, 'つめた～い', '#1974b5')
  for (let j = 0; j < 6; j++) display(0, 0.056 + 0.013 * j, 0.392, 0.945, 0.006, 0.013, black)
}
