import { SphereGeometry } from 'three'
import { stamp, tube, oval, ring, rod, detail, pi, sin, cos } from './kit.js'
const petal = new SphereGeometry(1, 5, 3)
const bud = (...args) => stamp(petal, ...args)
export const palette = ['#f07691', '#ffbe37', '#9983ed']
const paper = '#fff3d9'
export function bunch(color = 0, s = 1, wrapped = false) {
  if (wrapped) {
    tube(0, 0.105 * s, 0, 0.034 * s, 0.25 * s, '#d5a470', 0.127 * s, 9, detail)
    tube(0, 0.038 * s, 0, 0.055 * s, 0.035 * s, palette[color], 0.066 * s, 10, detail)
    for (let i of [-1, 1])
      oval(
        0.038 * s * i,
        0.04 * s,
        0.052 * s,
        0.044 * s,
        0.015 * s,
        0.017 * s,
        '#ac3846',
        detail,
        0,
        0,
        i * 0.56,
      )
  }
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i) * 0.046 * s,
      x = cos(a) * d,
      z = sin(a) * d,
      y = (0.41 - 0.007 * i + 0.025 * sin(i * 8)) * s
    rod([x * 0.19, 0, z * 0.19], [x, y, z], 0.006 * s, '#386242', 0.004 * s, detail, 5)
    bud(
      x * 0.89,
      y * 0.67,
      z * 0.89,
      0.031 * s,
      0.095 * s,
      0.023 * s,
      i % 2 ? '#759744' : '#43745a',
      detail,
      0,
      -a,
      -0.8,
    )
    const flower = color === 0 ? '#ffc2bc' : color === 1 ? '#ffdf67' : '#dcc3fc'
    for (let j = 0; j < 6; j++) {
      const b = (j * pi) / 3
      bud(
        x + 0.031 * s * cos(b),
        y + 0.009 * s * sin(b),
        z + 0.029 * s * sin(b),
        0.031 * s,
        0.025 * s,
        0.022 * s,
        i % 3 ? palette[color] : flower,
        detail,
        0,
        -b,
        0.38,
      )
    }
    bud(x, y + 0.016 * s, z, 0.022 * s, 0.023 * s, 0.022 * s, color === 1 ? '#8e4829' : paper, detail)
  }
}
export function mug(matcha = false) {
  const col = matcha ? '#80b8a8' : '#fdf3df'
  tube(0, 0.047, 0, 0.038, 0.094, col, 0.054, 22, detail)
  tube(0, 0.095, 0, 0.049, 0.002, matcha ? '#789142' : '#ae6538', 0.049, 22, detail)
  ring(0, 0.096, 0, 0.052, 0.003, col, detail, pi / 2)
  ring(0.052, 0.054, 0, 0.028, 0.006, col, detail)
  tube(0, 0.023, 0, 0.043, 0.008, matcha ? '#305a52' : '#cb7541', 0.044, 22, detail)
  for (let i = 0; i < 5; i++)
    oval(
      0.012 * sin(i * 1.257),
      0.097,
      0.012 * cos(i * 1.257),
      0.009,
      0.0015,
      0.017,
      paper,
      detail,
      0,
      i * 1.257,
    )
  oval(0, 0.098, 0, 0.006, 0.002, 0.006, '#edaf61', detail)
}
