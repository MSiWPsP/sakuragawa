export const aobaGate = { x: -20.25, south: 47.34, w: 4.0 }
const obstacles = [
  [-28, 96, 3.51, 3.2], [-32, 119.8, 3.51, 3.2],
  [-19, 110.55, 2.6, 3.49], [-16.7, 96.8, 3.25, 5.23],
  [-22.6, 104.38, 0.44, 0.96], [-29.94, 105.3, 0.6, 0.6],
  [-33.6, 125.1, 0.6, 0.6],
]
export const atAoba = (x, z) => x >= -37 && x <= -12 && z >= 89 && z <= 128
export const onAobaPath = (x, z) =>
  z >= aobaGate.south && z <= 91 && Math.abs(x - aobaGate.x) < aobaGate.w / 2
export function aobaFits(x, z) {
  return (atAoba(x, z) || onAobaPath(x, z)) &&
    obstacles.every(([cx, cz, w, d]) => Math.abs(x - cx) > w || Math.abs(z - cz) > d)
}
export const aobaMap = `
<path fill="#a7bd86" d="M-24 46H-17V89H-11V129H-38V89H-24Z"/>
<path d="M-20.25 45V104L-21.5 107V121M-21.5 111.7H-31"
 fill="none" stroke="#f8ead2" stroke-width="2"/>
<path fill="#548276" d="M-21 107H-17V114H-21Z"/>
<path fill="#bd7775" d="M-31 93H-25V99H-31ZM-35 117H-29V123H-35Z"/>
<text x="-15" y="105" font-size="3.3" fill="#294943" font-weight="700">共同卖店</text>
<text x="-25" y="84" font-size="2.8" text-anchor="end" fill="#294943">青叶村步道</text>`
