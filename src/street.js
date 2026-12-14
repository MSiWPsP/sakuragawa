import * as T from 'three'
import {
  box,
  plane,
  floor,
  rod,
  ring,
  wire,
  tube,
  at,
  collider,
  pi,
  dark,
  iron,
  lit,
  detail,
  label,
  lamp,
  glow,
  texture,
  canvas,
  rnd,
  pick,
} from './kit.js'
import { tree, bush } from './nature.js'
import { waterAt } from './sky.js'
const pavement = (tiled) => {
  const map = texture(
    canvas(1024, 1024, (c, w, h) => {
      const img = c.createImageData(w, h)
      for (let i = 0; i < img.data.length; i += 4) {
        let n = rnd(-1, 1),
          v = (tiled ? 215 : 143) + n * (tiled ? 14 : 27) + (rnd() > 0.968 ? rnd(-49, 56) : 0)
        img.data[i] = v + (tiled ? 5 : -7)
        img.data[i + 1] = v
        img.data[i + 2] = v + (tiled ? -6 : 10)
        img.data[i + 3] = 255
      }
      c.putImageData(img, 0, 0)
      if (!tiled) {
        for (let i = 0; i < 1900; i++) {
          let x = rnd(0, w),
            y = rnd(0, h),
            r = rnd(4, 89)
          let g = c.createRadialGradient(x, y, 0, x, y, r)
          g.addColorStop(0, pick(['#e5e7fa11', '#161a2217', '#c0917814']))
          g.addColorStop(1, '#312f4000')
          c.fillStyle = g
          c.fillRect(x - r, y - r, r * 2, r * 2)
        }
        for (let j = 0; j < 6; j++) {
          let x = rnd(0, w),
            y = rnd(0, h)
          c.beginPath()
          c.moveTo(x, y)
          for (let i = 0; i < 28; i++) {
            x += rnd(-10, 13)
            y += rnd(-3, 10)
            c.lineTo(x, y)
          }
          c.strokeStyle = '#23213340'
          c.lineWidth = 1.34
          c.stroke()
        }
      } else
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 8; j++) {
            c.fillStyle = pick(['#fff5d721', '#94837322', '#684f5215', '#fff2cf22'])
            c.fillRect(i * 128, j * 128, 128, 128)
            c.strokeStyle = '#877579ad'
            c.lineWidth = 1.8
            c.strokeRect(i * 128, j * 128, 128, 128)
          }
    }),
    true,
  )
  const m = new T.MeshLambertMaterial({ map, vertexColors: true })
  m.userData.nocast = true
  m.userData.pavement = true
  return m
}
export const asphalt = pavement(false),
  stone = pavement(true)
export function street() {
  box(-1, -0.78, 4, 44, 1.52, 90, '#a4a59c')
  box(33, -0.78, 4, 25, 1.52, 90, '#98a98a')
  box(-39, -0.78, 4, 16, 1.52, 90, '#97ab84')
  waterAt(0, -1.1, -175, 530, 268)
  waterAt(-27, -1.1, 10, 8.1, 102)
  floor(-1, 0, 4, 44, 90, stone, '#f1eae1', 7, 15)
  floor(33, 0, 4, 25, 90, stone, '#e2e5d8', 4, 15)
  floor(-39, 0, 4, 16, 90, stone, '#eae2cf', 3, 15)
  floor(0, 0.006, 4, 6.42, 87.5, asphalt, 0xffffff, 1, 14)
  for (let z of [11, -16.5, 35]) {
    floor(-11, 0.008, z, 17, 5.77, asphalt, 0xffffff, 3, 1)
    box(-4.337, 0.017, z - 1.292, 0.19, 0.008, 2.41, '#fffae1', detail)
    floor(
      -6.63,
      0.018,
      z - 1.159,
      1.03,
      3.165,
      label('止まれ', null, '#fff9ec', 0.32, { vertical: true, font: 'jp' }),
      0xffffff,
      1,
      1,
      -pi / 2,
    )
    for (let s of [-1, 1]) box(-11, 0.011, z + s * 2.57, 16, 0.004, 0.087, '#fffae8', detail)
  }
  for (let z of [-16.5, 13]) floor(24, 0.007, z, 40.7, 5, asphalt, 0xffffff, 7, 1)
  floor(26, 0.009, 3, 6, 88, asphalt, 0xffffff, 1, 13)
  floor(-18, 0.009, 4, 4.24, 86, asphalt, 0xffffff, 1, 14)
  for (let z of [11.32, -13.33, 31.34]) {
    for (let j = -3; j <= 3; j++) box(j * 0.834, 0.015, z, 0.423, 0.005, 2.16, '#fff8e3', detail)
  }
  for (const side of [-1, 1])
    for (let i = -39; i < 48; i++) {
      if (side === -1 && [11, -16.5, 35].some((z) => Math.abs(i - z) < 3.4)) continue
      if (side === 1 && [13, -16.5].some((z) => Math.abs(i - z) < 2.69)) continue
      box(side * 2.742, 0.015, i, 0.121, 0.007, 1.003, '#fffdeb', detail)
      box(side * 3.125, 0.037, i, 0.172, 0.09, 0.988, '#c1b6ae', detail)
      box(side * 2.984, 0.012, i, 0.124, 0.019, 0.98, '#8e8c8a', detail)
      if (i % 8 === 0) {
        box(side * 2.961, 0.023, i, 0.231, 0.009, 0.533, dark, detail)
        for (let k = -4; k <= 4; k++)
          box(side * 2.961, 0.028, i + k * 0.06, 0.23, 0.014, 0.029, iron, detail)
      }
    }
  for (let z = -33; z < 48; z += 16) {
    tube(-1.669, 0.017, z, 0.333, 0.015, '#444957', 0.333, 24, detail)
    ring(-1.669, 0.025, z, 0.288, 0.012, iron, detail, -pi / 2)
    ring(-1.669, 0.024, z, 0.181, 0.011, iron, detail, -pi / 2)
  }
  for (let z of [-35, -23, -9, 5, 19, 33, 46]) pole(-3.58, z, z !== 46)
  for (let z of [-32, -20, -6.42, 3.42, 22, 30, 41]) {
    tree(-3.69, z, z === 3.42 ? 1.128 : rnd(0.84, 1.07))
  }
  tree(-4.598, 16.83, 1.286)
  for (let z of [-33, -20, -11, 1.6, 10.04, 19, 26, 41])
    tree([-33, 1.6, 26, 41].includes(z) ? 11.76 : 8.61, z, z === 10.04 ? 1.38 : rnd(0.91, 1.12))
  for (let z = -36; z < 47; z += 1.1)
    if (!((z > -19 && z < -14) || (z > 10 && z < 16)))
      bush(
        Math.min(...[-28, -2, 34].map((p) => Math.abs(p - z))) < 7.6 ? 11.365 : 7.997,
        z,
        rnd(0.58, 1.18),
        0.05,
        rnd() < 0.18,
      )
}
export function pole(x, z, next) {
  at(x, 0, z, 0, () => {
    const col = '#737079'
    tube(0, 4.63, 0, 0.15, 9.26, col, 0.095, 10)
    tube(0, 1.18, 0, 0.163, 1.11, '#e3a12f')
    for (let j = 0; j < 5; j++) tube(0, 0.76 + j * 0.217, 0, 0.17, 0.12, '#30343d')
    collider(0, 0, 0.27, 0.27)
    for (let y of [5.8, 7.6, 8.9]) {
      box(0, y, 0, 2.43, 0.106, 0.117, iron)
      for (let s of [-1, 1]) {
        rod([0, y - 0.63, 0], [s * 0.78, y, 0], 0.038, iron)
        tube(s * 1.11, y + 0.122, 0, 0.056, 0.24, '#c1c3b7')
        if (next)
          wire(
            [s * 1.11, y + 0.23, 0],
            [s * 1.11, y + 0.23, z === 33 ? 13 : z === -35 ? 12 : 14],
            y === 8.9 ? 0.46 : 0.68,
            y === 5.8 ? 0.027 : 0.017,
          )
      }
    }
    if (next) wire([0.19, 6.38, 0], [0.19, 6.38, 14], 0.77, 0.042)
    tube(0.36, 7.02, 0.015, 0.25, 0.79, '#9da7ab')
    for (let y of [6.68, 7.36]) tube(0.36, y, 0.015, 0.26, 0.05, iron)
    rod([0, 4.59, 0], [1.09, 5.28, 0], 0.046, iron)
    box(1.39, 5.26, 0, 0.79, 0.136, 0.25, dark)
    box(1.39, 5.18, 0, 0.68, 0.056, 0.226, '#fff7ce', lit)
    lamp(1.39, 5.05, 0, 2.76)
    glow(1.39, 0, 9.643, 10.174)
    if (z === 5 || z === 33 || z === -23) {
      rod([0, 4.72, 0], [0.92, 4.72, 0], 0.028, dark)
      plane(
        0.525,
        3.795,
        0.019,
        0.721,
        1.759,
        label('桜まつり', '#d94360', '#fff3ed', 0.41, { vertical: true, border: true }),
      )
      plane(
        0.525,
        3.795,
        0.01,
        0.721,
        1.759,
        label('桜まつり', '#d94360', '#fff3ed', 0.41, { vertical: true, border: true }),
        0xffffff,
        pi,
      )
    }
  })
}
