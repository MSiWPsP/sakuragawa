import { interior, frontPosters, drinkWindow } from './market.js'
import * as T from 'three'
import {
  box,
  moving,
  effects,
  floor,
  clamp,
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
  tube,
  ring,
} from './kit.js'
import { pot } from './nature.js'
const jade = '#007c69',
  orange = '#ff8b29',
  silver = '#bccace',
  ivory = '#fffbdf'
const pane = new T.MeshBasicMaterial({
  transparent: true,
  opacity: 0.083,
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
export function vending(x, z, yaw, blue = false) {
  at(x, 0, z, yaw, () => {
    let color = blue ? '#1684bf' : '#da222c'
    box(0, 1.027, 0, 1.122, 2.022, 0.771, color)
    box(0, 1.475, 0.398, 1.036, 0.938, 0.021, ivory, lit)
    drinkWindow(blue)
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
function entrance() {
  const doors = []
  for (let side of [-1, 1]) {
    const panel = moving(() => {
      const x = side * 0.51
      box(x, 1.413, 0.224, 1.003, 2.678, 0.024, '#94d4e3', pane)
      for (let u of [-1, 1]) box(x + u * 0.491, 1.402, 0.217, 0.042, 2.729, 0.058, silver)
      for (let y of [0.088, 2.717]) box(x, y, 0.217, 1.027, 0.092, 0.061, silver)
      box(x, 1.162, 0.237, 0.98, 0.106, 0.029, jade, lit)
      box(x, 1.06, 0.237, 0.978, 0.038, 0.032, orange, lit)
      for (let k of [-1, 1]) {
        plane(
          x,
          1.617,
          0.218 + k * 0.041,
          0.487,
          0.169,
          label(k * side < 0 ? '◀ 自動' : '自動 ▶', jade, '#fffdf3', 2.89, {
            light: 0.38,
            night: 0.72,
          }),
          0xffffff,
          k === 1 ? 0 : pi,
        )
        plane(
          x,
          0.278,
          0.218 + k * 0.041,
          0.623,
          0.162,
          label('足もと注意', '#ffde61', '#553c2a', 3.85),
          0xffffff,
          k === 1 ? 0 : pi,
        )
      }
    })
    panel.traverse((m) => (m.castShadow = false))
    doors.push(panel)
  }
  box(0, 2.88, 0.226, 2.28, 0.271, 0.33, silver)
  box(0, 2.787, 0.406, 0.276, 0.068, 0.045, dark)
  box(0, 2.782, 0.433, 0.041, 0.012, 0.016, '#a3f681', lit)
  floor(
    0,
    0.049,
    -0.674,
    2.143,
    1.22,
    label('はるマート', '#215b57', '#fff1d2', 1.77, { size: 0.37, light: 0.23, night: 0.4 }),
  )
  for (let z of [0.159, 0.246]) box(0, 0.047, z, 2.14, 0.021, 0.036, silver)
  let amount = 0,
    last = 0
  effects.push((s) => {
    const d = (a) => Math.max(Math.abs(a.x + 8.996) * 1.027, Math.abs(a.z - 7.06))
    let nearest = d(s)
    for (const a of s.life.locals) if (!a.resting) nearest = Math.min(nearest, d(a))
    const goal = clamp((2.13 - nearest) / 0.972, 0, 1)
    const dt = Math.min(0.72, s.t - last)
    last = s.t
    amount = Math.max(goal, amount - dt * 1.74)
    doors[0].position.x = -amount
    doors[1].position.x = amount
    s.door = amount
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
    for (let s of [-1, 1]) {
      box(s * 4.834, 2.043, 0.408, 0.27, 4.083, 0.338, '#e4ded3')
      for (let j = 0; j < 18; j++)
        box(s * 4.834, 0.116 + j * 0.22, 0.578, 0.268, 0.009, 0.012, '#bab1a5', detail)
    }
    box(0, 4.126, -3.32, 9.938, 0.183, 7.75, iron)
    for (let z of [-5.69, -3.75, -1.32]) {
      box(0, 3.148, z, 8.78, 0.086, 0.173, '#fffbe1', lit)
      for (let x of [-3, 0, 3]) lamp(x, 3.05, z, 0.91)
    }
    // Metal canopy and drip rail over the forecourt.
    box(0, 3.049, 0.851, 9.995, 0.081, 1.038, silver)
    box(0, 3.053, 1.328, 10.015, 0.107, 0.086, jade)
    for (const x of [-3, 0, 3]) box(x, 3.002, 0.971, 2.413, 0.022, 0.092, ivory, lit)
    interior()
    frontPosters()
    entrance()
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
      }
      if (doors) {
        box(0, 2.796, -0.446, 2.081, 0.368, 0.145, silver)
        plane(0, 2.904, -0.041, 1.984, 0.214, label('いらっしゃいませ', jade, ivory, 6.4))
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
