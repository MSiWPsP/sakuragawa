import * as T from 'three'
import {
  box,
  oval,
  ring,
  tube,
  rod,
  plane,
  label,
  painted,
  lettering,
  lit,
  detail,
  pi,
  moving,
  effects,
  local,
  clamp,
} from './kit.js'

const cedar = '#915334',
  dark = '#4c2e28',
  honey = '#d39b5e',
  paper = '#fff2cf',
  jade = '#245c50'
const silk = ['#4b8563', '#b24f2f']
const rim = (x, y, z, r, w, c) => ring(x, y, z, r, w, c, detail, pi / 2)

function teaPrint() {
  return painted(
    'aoba-harvest',
    768,
    512,
    (c, w, h) => {
      c.fillStyle = '#fceace'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#dc5a37'
      c.beginPath()
      c.arc(515, 146, 91, 0, 2 * pi)
      c.fill()
      for (let i = 0; i < 5; i++) {
        c.fillStyle = ['#aec49a', '#749e87', '#498272', '#225753', '#173f39'][i]
        c.beginPath()
        c.moveTo(0, h)
        for (let x = 0; x <= w; x += 4)
          c.lineTo(
            x,
            220 + 52 * i + Math.sin(0.009 * x + i * 2.5) * 44 + Math.cos(0.021 * x - 2 * i) * 19,
          )
        c.lineTo(w, h)
        c.fill()
      }
      lettering(c, '青 葉 新 茶', 215, 102, 73, jade, 900, 'serif')
      lettering(c, '春 の 一 番 摘 み', 210, 165, 25, cedar)
      lettering(c, 'A O B A    •    T E A   G A R D E N', 384, 466, 23, paper)
    },
    0.26,
    0.69,
  )
}

function teaSet(i) {
  const center = i ? 0.85 : -0.85
  const color = i ? '#92492e' : '#286660'
  const tea = i ? '#c27b2d' : '#adc248'
  const z = -0.98
  box(center, 1.259, -1.2, 1.41, 0.04, 0.8, dark)
  box(center, 1.283, -1.2, 1.36, 0.012, 0.75, '#af7345')
  box(center, 1.14, -0.702, 0.82, 0.205, 0.04, dark)
  plane(
    center,
    1.14,
    -0.678,
    0.79,
    0.19,
    label(i ? '焙じ茶  •  試飲' : '新茶  •  試飲', color, paper, 4.1),
  )
  tube(center, 1.302, z, 0.167, 0.022, dark, 0.18, 20)
  tube(center, 1.38, z, 0.072, 0.14, paper, 0.106, 24)
  rim(center, 1.453, z, 0.103, 0.008, color)
  rim(center, 1.402, z, 0.096, 0.005, color)
  // Brass pivots hold the pot above the cup. Rotate around the axle through its belly.
  const axle = center - 0.348
  tube(axle, 1.311, z, 0.188, 0.042, dark, 0.188, 20)
  for (const sign of [-1, 1]) {
    const arm = z + sign * 0.172
    rod([axle, 1.319, arm], [axle, 1.745, arm], 0.018, honey)
    rod([axle, 1.745, z], [axle, 1.745, arm], 0.023, dark)
    oval(axle, 1.745, arm, 0.037, 0.037, 0.02, honey)
  }
  const pot = moving(() => {
    const x = axle
    oval(x, 1.433, z, 0.195, 0.144, 0.159, color)
    tube(x, 1.565, z, 0.129, 0.04, color, 0.093, 18)
    oval(x, 1.608, z, 0.034, 0.03, 0.034, honey)
    rim(x, 1.559, z, 0.124, 0.007, honey)
    rod([x + 0.11, 1.414, z], [center - 0.073, 1.514, z], 0.066, color, 0.032)
    rod([center - 0.09, 1.504, z], [center, 1.524, z], 0.032, color, 0.026)
    rod([x - 0.11, 1.451, z], [x - 0.29, 1.528, z + 0.037], 0.039, dark, 0.051)
  })
  const pivot = local(axle, 1.433, z)
  const liquid = moving(() => tube(center, 1.454, z, 0.096, 0.006, tea, 0.096, 24))
  const stream = moving(() => tube(center - 0.01, 1.537, z, 0.012, 0.166, tea, 0.009, 9))
  const mist = moving(() => {
    for (let n = -1; n <= 1; n++)
      oval(center + n * 0.046, 1.57 + 0.03 * n, z, 0.018, 0.088, 0.017, paper, detail, 0, 0, 0.16 * n)
  })
  const steam = new T.MeshBasicMaterial({ color: 0xfff8e5, transparent: true, depthWrite: false })
  mist.children.forEach((m) => {
    m.material = steam
    m.castShadow = false
  })
  effects.push((s) => {
    const active = s.tea?.side === i
    const t = active ? s.t - s.tea.start : 0
    const lift = T.MathUtils.smoothstep(t, 0, 0.58) * (1 - T.MathUtils.smoothstep(t, 1.69, 2.32))
    pot.rotation.x = -0.61 * lift
    pot.position.copy(pivot).applyQuaternion(pot.quaternion).negate().add(pivot)
    pot.position.y += 0.312
    stream.visible = t >= 0.57 && t < 1.69
    liquid.visible = mist.visible = t >= 0.57
    if (mist.visible) {
      const a = clamp((t - 0.57) / 1.12, 0, 1)
      liquid.position.y = -0.002 + 0.009 * a
      mist.position.y = 0.053 * Math.sin(t * 3.1)
      mist.position.z = 0.031 * Math.cos(t * 2.2)
      steam.opacity = a * (0.18 + 0.06 * Math.sin(t * 3.7))
    }
  })
}

export function teaShop() {
  for (let n = -10; n <= 10; n++)
    box(n * 0.305, 0.301, 0, 0.3, 0.012, 4.88, n % 2 ? '#b77c4f' : '#c88d5b')
  box(0, 0.091, 2.63, 1.68, 0.19, 0.38, cedar)
  for (const x of [2.43, 2.87]) tube(x, 0.9, 2.66, 0.032, 0.68, dark)
  box(2.65, 1.18, 2.66, 0.86, 0.95, 0.072, honey)
  box(2.65, 1.18, 2.7, 0.78, 0.87, 0.02, '#1b3933')
  plane(2.65, 1.36, 2.72, 0.69, 0.27, label('本日の茶', '#1b3933', paper, 2.55))
  plane(2.65, 1.02, 2.72, 0.67, 0.14, label('新茶 ・ 焙じ茶', '#1b3933', '#efcf78', 4.78))
  for (const k of [-1, 1]) {
    const x = 1.84 * k
    // Slatted crates of mandarins and green pears line the entrance.
    for (const edge of [-1, 1]) {
      box(x, 1.182, 1.37 + edge * 0.37, 2.23, 0.156, 0.055, honey)
      box(x + edge * 1.08, 1.182, 1.37, 0.056, 0.156, 0.76, honey)
    }
    for (let j = 0; j < 20; j++) {
      const u = x + ((j % 7) - 3) * 0.293,
        v = 1.19 + Math.floor(j / 7) * 0.21
      const y = j < 14 ? 1.233 : 1.335
      oval(u, y, v, 0.136, 0.126, 0.13, k === 1 ? '#ed8620' : '#b7c64a')
      oval(u + 0.035, y + 0.12, v, 0.065, 0.015, 0.031, '#406135', detail, 0, j, 0.18)
    }
    plane(
      x,
      1.075,
      1.82,
      1.14,
      0.226,
      label(k === 1 ? 'みかん   ¥120' : '青なし   ¥180', paper, dark, 5),
    )
    for (let n = -1; n <= 1; n++) {
      box(x + n * 0.67, 2.295, 2.03, 0.649, 0.56, 0.04, jade)
      plane(x + n * 0.67, 2.298, 2.06, 0.48, 0.36, label(n ? '葉' : '茶', null, paper, 1.3))
    }
    // Timber lattice, cream paper and pendant lanterns.
    box(k * 3.12, 1.66, -0.29, 0.04, 1.83, 2.93, '#ffe3ac', lit)
    for (let n = -5; n <= 5; n++) box(k * 3.07, 1.66, -0.29 + n * 0.28, 0.06, 1.87, 0.035, cedar)
    for (let n = -2; n <= 2; n++) box(k * 3.07, 1.66 + n * 0.45, -0.29, 0.06, 0.044, 2.89, cedar)
    for (const lx of [k * 2.86, k * 0.97]) {
      const front = Math.abs(lx) > 2
      const lz = front ? 2.37 : -0.56
      const y = front ? 2.16 : 2.42
      tube(lx, y + 0.355, lz, 0.016, 0.65, dark)
      oval(lx, y, lz, 0.182, 0.239, 0.182, front ? '#ffb252' : '#ffdd97', lit)
      for (let n = -3; n <= 3; n++)
        rim(lx, y + n * 0.068, lz, 0.184 * Math.sqrt(1 - ((n * 0.068) / 0.24) ** 2), 0.006, cedar)
      tube(lx, y - 0.213, lz, 0.102, 0.037, dark)
    }
    box(2.96 * k, 1.56, -1.82, 0.062, 2.24, 0.45, dark)
    // Lacquer tea tins with printed bands.
    for (let row = 0; row < 4; row++) {
      const y = 0.82 + row * 0.48
      box(2.04 * k, y, -1.82, 1.96, 0.061, 0.44, cedar)
      for (let j = 0; j < 6; j++) {
        const u = k * (1.26 + j * 0.31)
        const col = [jade, '#ac4635', '#33445e', '#d8ac51'][(j + row) % 4]
        tube(u, y + 0.209, -1.8, 0.116, 0.349, col, 0.116, 10)
        tube(u, y + 0.358, -1.8, 0.12, 0.035, honey, 0.12, 10)
        plane(u, y + 0.2, -1.677, 0.102, 0.154, label('茶', paper, col, 0.69))
      }
    }
    box(2.89 * k, 0.67, -0.15, 0.46, 0.73, 1.89, cedar)
    box(2.89 * k, 1.068, -0.15, 0.49, 0.076, 1.97, honey)
    for (let j = 0; j < 5; j++) {
      const v = -0.89 + j * 0.35
      box(2.87 * k, 1.33, v, 0.23, 0.46, 0.285, j % 2 ? silk[0] : silk[1])
      box(2.87 * k, 1.37, v, 0.241, 0.091, 0.294, paper)
    }
  }
  box(0, 2.83, 0, 6.35, 0.08, 4.29, '#e3be8c')
  for (const z of [-1.96, -0.18, 1.96]) box(0, 2.704, z, 6.4, 0.18, 0.14, dark)
  box(0, 2.002, -2.02, 2, 1.38, 0.09, dark)
  plane(0, 2.002, -1.963, 1.9, 1.27, teaPrint())
  box(0, 0.744, -1.275, 3.51, 0.89, 1.02, cedar)
  for (let i = -13; i <= 13; i++) box(i * 0.126, 0.744, -0.752, 0.103, 0.88, 0.04, honey)
  box(0, 1.19, -1.247, 3.66, 0.098, 1.11, dark)
  for (let i = 0; i < 2; i++) teaSet(i)
  for (const x of [1.02, 1.54]) tube(x, 2.316, 1.94, 0.009, 0.742, honey)
  box(1.28, 1.76, 1.919, 0.83, 0.52, 0.05, cedar)
  plane(1.28, 1.76, 1.95, 0.77, 0.46, label('本日\u3000新茶', jade, paper, 2.6))
}
