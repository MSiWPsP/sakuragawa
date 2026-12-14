// Props use room coordinates: negative Z points to the back wall. Shared
// surfaces are batched and culled together with the room's existing decor.
import {
  box,
  plane,
  local,
  collider,
  tube,
  at,
  label,
  lit,
  cream,
  dark,
  wood,
  pi,
  painted,
  lettering,
} from './kit.js'
const red = '#b4493e',
  oak = '#b37645',
  jade = '#35635c',
  gold = '#e9b151'
function bench(r, block, x, z, width, color, yaw = 0) {
  block(x, 0.27, z, width, 0.42, 0.46, wood)
  block(x, 0.49, z, width + 0.06, 0.08, 0.5, color)
  collider(x, z, width + 0.06, 0.5)
  const pos = local(x, 0, z)
  r.seats.push({ x: pos.x, z: pos.z, yaw: r.yaw + yaw })
}
function bookshop(r, back, { block, sign, pendant }) {
  const spines = [jade, '#ddad62', red, '#548290', '#493c55', '#c07753', cream]
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.99
    block(x, 1.21, back + 0.44, 1.98, 2.34, 0.56, '#51312a')
    for (let k = 0; k < 5; k++) {
      const y = 0.19 + k * 0.438
      block(x, y, back + 0.53, 1.96, 0.045, 0.54, oak)
      // Repeated, slightly irregular spines; no per-book materials or lights.
      for (let j = 0; j < 15; j++) {
        const u = x - 0.854 + j * 0.122
        const h = 0.26 + ((j * 13 + k * 7 + i + 4) % 7) * 0.018
        block(u, y + h / 2 + 0.023, back + 0.732, 0.108, h, 0.136, spines[(j * 3 + k + i + 2) % 7])
        if (j % 3 === 1) block(u, y + 0.1, back + 0.803, 0.086, 0.02, 0.01, cream)
      }
    }
    sign(x, 2.508, back + 0.614, 1.51, 0.249, ['海辺の本', '桜川文庫', '鉄道と旅'][i + 1], wood)
  }
  collider(0, back + 0.44, 5.96, 0.85)
  for (const k of [-1, 1]) {
    const x = 1.73 * k
    block(x, 0.74, -0.62, 1.66, 0.087, 1.18, oak)
    collider(x, -0.62, 1.66, 1.18)
    for (const a of [-0.67, 0.67])
      for (const z of [-1.02, -0.22]) block(x + a, 0.37, z, 0.084, 0.74, 0.084, wood)
    for (let i = 0; i < 4; i++)
      block(x + 0.43, 0.813 + 0.059 * i, -0.79, 0.43, 0.053, 0.53, spines[2 + i])
    for (const a of [-1, 1]) block(x - 0.23 + a * 0.154, 0.811, -0.48, 0.305, 0.049, 0.483, cream)
    for (let j = 0; j < 5; j++) block(x - 0.39, 0.838, -0.342 - j * 0.062, 0.202, 0.008, 0.011, wood)
    bench(r, block, x, 0.59, 0.76, jade)
    pendant(x, -0.49, 2.2)
  }
}
function bath(r, back, { block, framed, wallArt, sign }) {
  const tile = '#77b7ba',
    y = back + 1.54
  framed(0, 1.72, back + 0.16, 4.18, 1.85, wallArt(false))
  block(0, 0.12, y, 5.46, 0.14, 2.45, '#428e9d')
  for (let j = 0; j < 17; j++)
    block(
      ((j % 5) - 2) * 0.92,
      0.196,
      y - 0.82 + (j % 4) * 0.55,
      0.18 + (j % 3) * 0.12,
      0.007,
      0.026,
      '#b2e3da',
    )
  for (const k of [-1, 1]) {
    block(0, 0.18, y + k * 1.18, 5.71, 0.28, 0.14, tile)
    block(k * 2.79, 0.18, y, 0.14, 0.28, 2.44, tile)
    for (let i = -12; i <= 12; i++) block(i * 0.226, 0.329, y + k * 1.18, 0.218, 0.031, 0.168, cream)
    for (let i = 0; i < 5; i++)
      block(k * 2.61, 0.24 + i * 0.43, back + 0.41, 0.63, 0.418, 0.43, i % 2 ? oak : wood)
    const x = k * 1.02
    bench(r, block, x, y + 1.57, 1.89, oak)
    for (let i = 0; i < 3; i++) {
      tube(k * 2.32, 0.19 + i * 0.12, y + 1.76, 0.169, 0.208, oak, 0.129, 12)
      tube(k * 2.32, 0.24 + i * 0.12, y + 1.76, 0.169, 0.015, wood, 0.165, 12)
    }
    block(k * 2.83, 1.21, 1.29, 0.47, 2.32, 2.22, wood)
    for (let z = 0; z < 4; z++)
      for (let a = 0; a < 5; a++) {
        block(
          k * 2.58,
          0.34 + a * 0.437,
          0.49 + 0.53 * z,
          0.04,
          0.408,
          0.496,
          (a + z) % 2 ? '#cd9560' : '#ba7a4a',
        )
        block(k * 2.55, 0.34 + a * 0.437, 0.49 + 0.53 * z, 0.046, 0.069, 0.105, gold)
      }
    collider(k * 2.83, 1.29, 0.53, 2.22)
  }
  collider(0, y, 5.71, 2.44)
  sign(0, 0.547, back + 0.56, 1.52, 0.28, '足 湯　・　ゆ', '#215775')
}
function arcadeRoom(r, back, { block, sign }) {
  const screen = painted(
    'town-cab',
    360,
    240,
    (c, w, h) => {
      c.fillStyle = '#111635'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#e95a75'
      c.beginPath()
      c.arc(254, 106, 62, 0, 7)
      c.fill()
      for (let j = 0; j < 8; j++) {
        c.fillStyle = '#181a3b'
        c.fillRect(162, 102 + j * 9, 180, 3)
        c.fillStyle = j % 2 ? '#2b1f4d' : '#37285c'
        c.fillRect(j * 46, 160 - (j % 3) * 22, 46, 96)
      }
      c.fillStyle = '#fcd178'
      c.fillRect(0, 197, w, 6)
      c.fillStyle = '#77d6d0'
      c.fillRect(52, 122, 139, 68)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = '#342547'
        c.fillRect(61 + i * 33, 135, 23, 28)
      }
      lettering(c, '桜 川 鉄 道', w / 2, 48, 35, cream, 800, 'jp')
    },
    0.75,
    1,
  )
  for (const i of [-1, 0, 1]) {
    const x = i * 1.63,
      z = back + 1.35,
      edge = i === 0 ? red : '#493064'
    block(x, 1.13, z, 1.39, 2.22, 0.9, dark)
    block(x, 0.52, z + 0.39, 1.42, 0.98, 0.956, edge)
    block(x, 0.998, z + 0.72, 1.39, 0.12, 0.65, '#26354c')
    block(x, 2.171, z + 0.51, 1.394, 0.31, 0.44, edge)
    for (const k of [-1, 1])
      block(x + k * 0.663, 1.49, z + 0.504, 0.052, 1.09, 0.124, i ? '#76cded' : gold, lit)
    sign(x, 2.181, z + 0.743, 1.152, 0.228, '桜川電車', edge)
    plane(x, 1.532, z + 0.459, 1.216, 0.811, screen)
    tube(x - 0.395, 1.13, z + 0.734, 0.038, 0.14, cream)
    tube(x - 0.395, 1.232, z + 0.734, 0.085, 0.1, red)
    for (let j = 0; j < 3; j++)
      tube(x + 0.039 + j * 0.174, 1.089, z + 0.792 - 0.076 * j, 0.071, 0.062, [gold, red, '#81cdb3'][j])
    collider(x, z + 0.25, 1.42, 1.53)
    bench(r, block, x, z + 1.72, 0.732, edge)
  }
}
function school(r, back, { block, sign }) {
  block(0, 1.65, back + 0.181, 4.68, 1.557, 0.146, wood)
  sign(0, 1.65, back + 0.264, 4.48, 1.404, '♪   1   3   4   2', jade, '#ffefd0')
  block(0, 0.914, back + 0.327, 4.76, 0.072, 0.218, oak)
  for (let i = 0; i < 4; i++)
    block(i * 0.16, 0.969, back + 0.364, 0.131, 0.037, 0.048, i % 2 ? cream : gold)
  for (const k of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const x = k * 1.466,
        z = -1.51 + i * 1.911
      block(x, 0.741, z, 1.21, 0.077, 0.537, oak)
      for (const a of [-1, 1]) block(x + a * 0.49, 0.388, z, 0.052, 0.711, 0.437, dark)
      block(x, 0.802, z, 0.42, 0.039, 0.316, cream)
      block(x + 0.37, 0.793, z, 0.023, 0.026, 0.262, red)
      collider(x, z, 1.21, 0.537)
      bench(r, block, x, z + 0.69, 0.66, oak)
    }
  block(0, 0.56, back + 0.94, 1.773, 1.01, 0.592, oak)
  block(0, 1.093, back + 0.94, 1.82, 0.093, 0.658, wood)
  for (let i = -5; i <= 5; i++) {
    block(i * 0.137, 1.156, back + 0.94, 0.123, 0.049, 0.469, cream)
    if (i % 3) block(i * 0.137 + 0.067, 1.19, back + 0.856, 0.052, 0.06, 0.273, dark)
  }
  collider(0, back + 0.94, 1.82, 0.658)
}
export const townRooms = { books: bookshop, bath, arcade: arcadeRoom, school }

// A small riverside play yard on a non-interactive former house plot.
export function schoolyard() {
  at(-39, 0, 26, pi / 2, () => {
    box(0, 0.029, 0, 6.62, 0.043, 7.32, '#d3b587')
    for (const k of [-1, 1]) {
      box(0, 0.054, k * 2.53, 5.3, 0.009, 0.052, cream)
      box(k * 2.62, 0.054, 0, 0.052, 0.009, 5.08, cream)
      box(k * 2.88, 1.33, -3.31, 0.093, 2.61, 0.092, jade)
    }
    box(0, 0.054, 0, 5.3, 0.009, 0.052, cream)
    for (let k = -9; k <= 9; k++) box(k * 0.32, 1.14, -3.31, 0.033, 2.11, 0.044, '#759784')
    box(0, 2.19, -3.31, 5.86, 0.078, 0.072, jade)
    collider(0, -3.31, 5.87, 0.12)
    for (const x of [-2.03, -0.96, 0.11]) {
      box(x, 0.777, -2.62, 0.071, 1.522, 0.071, red)
      collider(x, -2.62, 0.072, 0.072)
    }
    for (const x of [-1.495, -0.425]) box(x, x < -1 ? 1.102 : 1.437, -2.62, 1.071, 0.047, 0.047, dark)
    collider(-0.96, -2.62, 2.24, 0.071)
    for (let i = 0; i < 6; i++) {
      const x = (i % 2) * 0.58 + 0.88,
        z = 1.66 - Math.floor(i / 2) * 0.604
      box(x, 0.058, z, 0.565, 0.008, 0.565, i % 2 ? '#e5aba7' : '#83b6af')
    }
  })
}
export function publicSigns() {
  // Narrow, double-sided signs on the sidewalks, clear of the rail crossings.
  for (const [x, z, yaw, title, dir] of [
    [-19.71, 14, pi, '桜川小学校', '橋を渡る　→'],
    [-4.52, -18.77, 0, '古書店・銭湯', '海岸通　↑'],
    [12.28, 32, pi, '花見坂遊戯場', '商店街　↑'],
  ]) {
    at(x, 0, z, yaw, () => {
      box(0, 1.1, 0, 0.088, 2.2, 0.088, dark)
      box(0, 1.96, 0, 1.476, 0.512, 0.106, jade)
      box(0, 1.6, 0, 1.323, 0.264, 0.096, wood)
      for (const k of [-1, 1]) {
        plane(
          0,
          1.96,
          k * 0.057,
          1.4,
          0.418,
          label(title, jade, cream, 3.34, { size: 0.62 }),
          0xffffff,
          k < 0 ? pi : 0,
        )
        plane(
          0,
          1.6,
          k * 0.053,
          1.27,
          0.219,
          label(k === 1 ? dir : dir.replace('→', '←').replace('↑', '↓'), wood, cream, 5.8),
          0xffffff,
          k < 0 ? pi : 0,
        )
      }
      collider(0, 0, 0.106, 0.106)
    })
  }
}
