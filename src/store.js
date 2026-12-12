import * as T from 'three'
import {
  box,
  plane,
  at,
  shade,
  collider,
  pi,
  TAU,
  cream,
  dark,
  iron,
  lit,
  detail,
  label,
  lamp,
  glow,
  action,
  painted,
  lettering,
  rnd,
  pick,
  tube,
  ring,
} from './kit.js'
import { pot } from './nature.js'
const jade = '#007c69',
  mint = '#32b698',
  orange = '#ff8b29',
  silver = '#bccace',
  ivory = '#fffbdf'
const pane = new T.MeshBasicMaterial({
  transparent: true,
  opacity: 0.16,
  vertexColors: true,
  depthWrite: false,
})
pane.userData.nocast = true
const brand = painted(
  'haru',
  1536,
  240,
  (c, w, h) => {
    c.fillStyle = '#fffcf2'
    c.fillRect(0, 0, w, h)
    c.fillStyle = jade
    c.fillRect(0, 0, w, 26)
    c.fillRect(0, h - 22, w, 22)
    c.fillStyle = orange
    c.fillRect(0, 32, w, 11)
    c.fillRect(0, h - 39, w, 11)
    for (let j = 0; j < 5; j++) {
      let a = (j / 5) * TAU
      c.beginPath()
      c.ellipse(246 + Math.sin(a) * 44, 123 - Math.cos(a) * 44, 24, 37, a, 0, TAU)
      c.fillStyle = j === 1 ? jade : orange
      c.fill()
    }
    lettering(c, 'はるマート', 668, 122, 138, jade, 950, 'jp', 670)
    lettering(c, 'HARU MART', 1194, 99, 55, jade, 900, 'sans-serif', 342)
    lettering(c, 'OPEN   24 H', 1194, 157, 39, '#df5b23', 800)
  },
  0.28,
  0.78,
)
const products = [
  '#c92936',
  '#ffa026',
  '#f5dd88',
  '#439ea6',
  '#9abc53',
  '#ff7a8b',
  '#6e4731',
  '#4194d0',
  '#fde9bb',
  '#e74b2b',
]
function stock(key, rows, cols, drinks) {
  return painted(
    'shelf' + key,
    1024,
    768,
    (c, w, h) => {
      c.fillStyle = drinks ? '#d7f2f9' : '#876f63'
      c.fillRect(0, 0, w, h)
      let dx = w / cols,
        dy = h / rows
      for (let j = 0; j < rows; j++) {
        let y = j * dy,
          col = pick(products)
        for (let i = 0; i < cols; i++) {
          if (i % 3 === 0 || drinks) col = pick(products)
          let x = i * dx + 3
          if (drinks) {
            c.fillStyle = col
            c.beginPath()
            c.roundRect(x + 6, y + dy * 0.14, dx - 18, dy * 0.68, 9)
            c.fill()
            c.fillStyle = '#dddfea'
            c.fillRect(x + 10, y + dy * 0.13, dx - 26, 7)
            c.fillStyle = '#ffffff77'
            c.fillRect(x + 12, y + dy * 0.19, 4, dy * 0.63)
          } else {
            c.fillStyle = col
            c.fillRect(x, y + dy * 0.13, dx - 6, dy * 0.75)
            c.fillStyle = '#fffaec'
            c.fillRect(x, y + dy * 0.16, dx - 6, dy * 0.07)
            c.fillStyle = '#ffffff33'
            c.fillRect(x + dx * 0.72, y + dy * 0.2, dx * 0.12, dy * 0.67)
          }
          lettering(
            c,
            pick(['茶', '珈琲', '桃', '水', 'MILK', '梅', '桜', 'ラムネ', 'COFFEE']),
            x + dx * 0.45,
            y + dy * 0.47,
            dx * 0.34,
            '#fff',
            900,
            'jp',
            dx * 0.63,
          )
          c.fillStyle = '#fffbe7'
          c.fillRect(x + dx * 0.16, y + dy * 0.91, dx * 0.64, dy * 0.086)
        }
        c.fillStyle = '#ddd9cc'
        c.fillRect(0, y + dy * 0.832, w, dy * 0.118)
        for (let i = 0; i < cols; i++) {
          c.fillStyle = drinks ? '#2964bb' : '#ffc947'
          c.fillRect(i * dx + dx * 0.19, y + dy * 0.86, dx * 0.62, dy * 0.069)
        }
      }
    },
    0.22,
    1.1,
  )
}
export function vending(x, z, yaw, blue = false) {
  at(x, 0, z, yaw, () => {
    let color = blue ? '#1684bf' : '#da222c'
    box(0, 1.027, 0, 1.122, 2.022, 0.771, color)
    box(0, 1.475, 0.398, 1.036, 0.938, 0.021, ivory, lit)
    plane(0, 1.469, 0.414, 0.991, 0.826, stock('machine' + blue, 3, 9, true))
    plane(
      0,
      0.858,
      0.394,
      0.974,
      0.179,
      label(blue ? 'S O D A   /   水' : 'さくら  ドリンク', color, ivory, 5.6, { size: 0.82 }),
    )
    box(0.304, 0.63, 0.424, 0.33, 0.278, 0.092, dark)
    box(0.376, 0.683, 0.478, 0.094, 0.04, 0.017, '#c4fd77', lit)
    ring(0.243, 0.626, 0.476, 0.064, 0.012, silver)
    box(0, 0.273, 0.397, 0.792, 0.213, 0.066, '#282934')
    plane(0, 1, 0.388, 0.82, 0.058, label('つ め た 〜 い', '#275eaf', '#ffffff', 12))
    collider(0, 0, 1.14, 0.78)
    shade(0, 0, 2.1, 1.6)
    glow(0, 0.663, 3.85, 4.02)
    action(0, 0.6, 1.69, 'soda', '买一瓶樱花汽水')
  })
}
function shelf(x, z, w) {
  at(x, 0, z, 0, () => {
    box(0, 0.882, 0, w, 1.729, 0.838, silver)
    for (let s of [-1, 1]) {
      plane(
        0,
        0.968,
        s * 0.427,
        w,
        1.491,
        stock('isle' + Math.floor(rnd(0, 3)), 4, 10, false),
        0xffffff,
        s === 1 ? 0 : pi,
      )
      for (let j = 0; j < 5; j++) box(0, 0.21 + j * 0.372, s * 0.449, w, 0.047, 0.077, ivory)
    }
    collider(0, 0, w, 0.918, 'shelf')
  })
}
export function store() {
  at(-8.996, 0, 6.87, 0, () => {
    box(0, 1.842, -6.92, 9.622, 3.69, 0.14, ivory)
    box(-4.73, 1.823, -3.44, 0.141, 3.64, 6.98, ivory)
    collider(0, -6.92, 9.59, 0.19)
    collider(-4.73, -3.44, 0.17, 6.92)
    box(0, 0.019, -3.478, 9.54, 0.037, 7.064, '#ebdfc9')
    for (let j = 0; j < 10; j++) box(j - 4.5, 0.04, -3.478, 0.014, 0.004, 6.982, '#aaa697', detail)
    for (let j = 0; j < 7; j++) box(0, 0.04, -j - 0.45, 9.53, 0.004, 0.012, '#aaa697', detail)
    box(0, 3.29, -3.32, 9.866, 0.249, 7.72, ivory)
    box(0, 4.126, -3.32, 9.938, 0.183, 7.75, iron)
    for (let z of [-5.69, -3.75, -1.32]) {
      box(0, 3.148, z, 8.78, 0.086, 0.173, '#fffbe1', lit)
      for (let x of [-3, 0, 3]) lamp(x, 3.05, z, 0.91)
    }
    for (let x of [-2.32, 2.32]) {
      box(x, 1.384, -6.521, 4.63, 2.66, 0.5, '#9cafa9')
      plane(x, 1.396, -6.261, 4.42, 2.481, stock('cold', 5, 16, true))
      for (let j = -2; j <= 2; j++) box(x + j * 0.884, 1.402, -6.212, 0.039, 2.54, 0.045, iron)
    }
    for (let z of [-4.61, -2.45]) for (let x of [-2.22, 2.22]) shelf(x, z, 2.66)
    at(-4.61, 0, -3.2, pi / 2, () => {
      box(0, 1.44, 0, 5.49, 2.8, 0.51, ivory)
      plane(0, 1.42, 0.269, 5.34, 2.61, stock('fun', 5, 18, false))
    })
    action(0, -2.85, 2.16, 'snack', '尝一口樱花饭团')
    // Continuous stripe around the glass corner.
    function facade(w, doors) {
      box(0, 3.594, 0, w, 0.954, 0.368, ivory, lit)
      for (let [dy, h, color] of [
        [0.387, 0.162, jade],
        [-0.37, 0.19, jade],
        [0.219, 0.073, orange],
        [-0.182, 0.074, orange],
      ])
        box(0, 3.59 + dy, 0.189, w, h, 0.031, color, lit)
      if (doors) {
        box(0, 3.59, 0.223, 6.786, 1.079, 0.093, ivory)
        plane(0, 3.59, 0.28, 6.784, 1.061, brand)
      }
      let gap = doors ? 1.016 : 0
      for (let s of [-1, 1]) {
        let span = w / 2 - gap,
          x = s * (gap + span / 2)
        box(x, 0.197, -0.454, span, 0.39, 0.152, '#d1d4c9')
        box(x, 1.731, -0.467, span, 2.708, 0.025, '#4eacbc', pane)
        collider(x, -0.461, span, 0.11, 'window')
        for (let j of [0.438, 1.288, 2.894]) box(x, j, -0.454, span, 0.06, 0.115, silver)
        for (let j = 0; j <= 3; j++)
          box(s * (gap + (span * j) / 3), 1.672, -0.437, 0.066, 2.83, 0.139, silver)
        box(x, 1.167, -0.422, span, 0.099, 0.09, jade, lit)
        box(x, 1.061, -0.422, span, 0.038, 0.081, orange, lit)
        if (doors)
          plane(
            x,
            1.722,
            -0.336,
            1.073,
            0.548,
            label(s === 1 ? '春の新作' : 'お弁当', s === 1 ? '#e96b76' : jade, '#fff9da', 2, {
              border: true,
            }),
          )
      }
      if (doors) {
        box(0, 2.796, -0.446, 2.081, 0.368, 0.145, silver)
        plane(0, 2.796, -0.359, 1.984, 0.308, label('いらっしゃいませ', jade, ivory, 6.4))
      }
    }
    at(0, 0, 0.446, 0, () => facade(9.836, true))
    at(5.153, 0, -3.242, pi / 2, () => facade(7.719, false))
    for (let x of [-4.694, 4.687]) box(x, 1.606, 0.016, 0.21, 3.2, 0.237, ivory)
    vending(-3.92, 0.481, 0)
    vending(-2.697, 0.481, 0, true)
    for (let x of [-1.59, 4.645]) {
      tube(x, 0.498, 1.247, 0.071, 0.996, '#ffa32e')
      tube(x, 0.89, 1.247, 0.073, 0.076, cream)
      collider(x, 1.247, 0.152, 0.152)
    }
    pot(4.52, 0.61, 1.17)
    pot(4.05, 0.94, 0.81)
    shade(0, 0, 12.7, 2.26)
    glow(0, 0.28, 14.54, 9.872, 0.066, '#ffeed8')
  })
}
