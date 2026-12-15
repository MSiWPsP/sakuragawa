export const aobaGate = { x: -20.25, south: 47.34, w: 4.0 }
const obstacles = [
  [-28, 96, 3.51, 3.2],
  [-32, 119.8, 3.51, 3.2],
  [-16.7, 96.8, 3.25, 5.23],
  [-22.6, 104.38, 0.44, 0.96],
  [-29.94, 105.3, 0.6, 0.6],
  [-33.6, 125.1, 0.6, 0.6],
]
// The front faces +X. Leave a clear aisle between the two produce stands.
export const shop = { x: -18.9, z: 110.55, name: '青叶共同卖店' }
export const shopRoof = (x, z) => Math.abs(z - shop.z) < 3.29 && x > shop.x - 2.66 && x < shop.x + 2.8
export const inShop = (x, z) => Math.abs(z - shop.z) < 3.18 && x > shop.x - 2.1 && x < shop.x + 2.03
export const teas = ['新茶', '焙茶']
export const teaSide = (z) => (z > shop.z ? 0 : 1)
export function shopHeight(x, z) {
  if (Math.abs(z - shop.z) > 3.42 || x < shop.x - 2.45) return 0
  if (x <= shop.x + 2.45) return 0.302
  if (x < shop.x + 2.83) return 0.19
  return 0
}
function shopFits(x, z) {
  const u = x - shop.x,
    v = Math.abs(z - shop.z)
  if (Math.abs(u - 2.66) < 0.41 && Math.abs(z - shop.z + 2.65) < 0.68) return false
  if (u < -2.46 || u > 2.23 || v > 3.51) return true
  if (u < -1.88 || v > 2.47) return false
  if (u < -0.43 && v < 2.05) return false
  return u < 0.72 || v < 0.52
}
export function teaPrompt(s) {
  if (!inShop(s.x, s.z) || s.x > shop.x + 0.67 || Math.abs(s.z - shop.z) > 1.74) return null
  if (s.tea) {
    if (Math.abs(s.z - shop.z - (s.tea.side ? -0.85 : 0.85)) > 1.05) return null
    const ready = s.t - s.tea.start >= 2.4
    return {
      id: ready ? 'tea-sip' : 'tea-wait',
      name: teas[s.tea.side] + (ready ? ' · 品一口，收下茶签' : ' · 正在冲泡…'),
    }
  }
  return { id: 'tea-brew', name: '试泡' + teas[teaSide(s.z)] + ' · 免费' }
}
export const atAoba = (x, z) => x >= -37 && x <= -12 && z >= 89 && z <= 128
export const onAobaPath = (x, z) =>
  z >= aobaGate.south && z <= 91 && Math.abs(x - aobaGate.x) < aobaGate.w / 2
export function aobaFits(x, z) {
  return (
    (atAoba(x, z) || onAobaPath(x, z)) &&
    shopFits(x, z) &&
    obstacles.every(([cx, cz, w, d]) => Math.abs(x - cx) > w || Math.abs(z - cz) > d)
  )
}
export const aobaMap = `
<path fill="#a7bd86" d="M-24 46H-17V89H-11V129H-38V89H-24Z"/>
<path d="M-20.25 45V104L-21.5 107V121M-21.5 111.7H-31"
 fill="none" stroke="#f8ead2" stroke-width="2"/>
<path fill="#548276" d="M-21 107H-16.5V109.7H-18V111.4H-16.5V114H-21Z"/>
<path fill="#fff5dd" d="M-20.5 109h2v1.5a1 1 0 0 1-2 0Z"/>
<path fill="#bd7775" d="M-31 93H-25V99H-31ZM-35 117H-29V123H-35Z"/>
<text x="-15" y="105" font-size="3.3" fill="#294943" font-weight="700">共同卖店</text>
<text x="-25" y="84" font-size="2.8" text-anchor="end" fill="#294943">青叶村步道</text>`
