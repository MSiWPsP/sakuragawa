// The bathhouse's sea-facing corner, in the original town's world coordinates.
// One roadside print; no new stamp, visit, save field or evening-only event.
import { action, at, box, collider, lettering, painted, pi, plane } from './kit.js'

const boardX = -15.36,
  boardZ = -35.76
const benchX = -11,
  benchZ = -38.15

// The ink plate is shared by the wooden display and the paper held beside the
// live scene. It is a drawing, not a second camera or a saved player photograph.
const print = [
  ['#f5ddb3', 'M0 0H352V136H0Z'],
  ['#f0a078', 'M231 8a23 23 0 1 1-.01 0'],
  ['#ffefc8', 'M0 19q64-4 103 1L49 23l-49-1M188 22q52-4 97 0l-72 2M215 29l52-2 27 2Z'],
  ['#827889', 'M0 58L37 41 68 49 97 35 138 8 161 25 183 36 207 52 252 46 321 62V80H0Z'],
  ['#fff0cf', 'M95 37L138 8 159 24 179 34 153 27 148 31 136 24 121 30 123 24Z'],
  ['#627e7a', 'M0 45Q33 40 72 55L90 54 140 63 185 54 204 58 272 45 297 50 334 41 352 44V74H0Z'],
  ['#619399', 'M0 63Q90 61 168 64T352 62V136H0Z'],
  [
    '#f6cf9e',
    'M192 68q30-4 78 0l-29 2 16 3-38 1 13 3h-34l26-5-18-1 12-2ZM205 81l64-3-12 3-24 2ZM6 73l69-2-32 3ZM103 80l54-3-10 3ZM287 78l65-3v2Z',
  ],
  ['#365c65', 'M284 64l14-7 14 2 7-5 14 4 7-1 12 6v4Z'],
  ['#fff2ca', 'M308 59l4-34 10 1 3 34Z'],
  ['#b45441', 'M311 35l12 1 1 9-14-1ZM307 21l10-8 10 9Z'],
  [
    '#4f4450',
    'M307 25l19 1v3l-19-1ZM310 21h2v5h-2ZM321 21h2v6h-2ZM58 33q8-2 12 4 2-7 11-6-7 2-10 9-5-6-13-7ZM24 20q5-1 10 3 3-5 9-4-5 1-9 7-4-5-10-6Z',
  ],
  ['#b99975', 'M0 96L352 81V136H0Z'],
  ['#f5d9a1', 'M0 94L352 79V82L0 98ZM0 121L352 101V104L0 124Z'],
  ['#88624f', 'M30 129l47-17 23-1-44 17ZM136 131l46-19 33-2-42 17ZM238 122l49-23 21 2-43 18Z'],
  // Three benches. The only basket is on the middle one, as in 潮声以前.
  ...[25, 139, 252].flatMap((x, i) => {
    const y = 91 - i * 4
    return [
      [
        '#4f4141',
        `M${x} ${y}l74-3v11l-74 3ZM${x + 5} ${y + 9}v18h5v-18ZM${x + 62} ${y + 6}v17h5v-17ZM${x - 3} ${y + 16}l78-4 2 5-80 4Z`,
      ],
      ['#da815c', `M${x + 1} ${y + 2}l71-3v5l-71 4ZM${x - 2} ${y + 14}l76-4 1 4-78 4Z`],
    ]
  }),
  ['#684933', 'M164 101l-3-14h25l-2 13ZM164 87c0-18 19-18 19 0h-2c0-14-15-14-15 0Z'],
  ['#eebe70', 'M164 89h19l-1 9-17 1Z'],
  ['#fff4d5', 'M173 88q5-5 11 0l3 10-10 1Z'],
]

export function seawallStory(town) {
  const mask = town?.books
  const read = Number.isInteger(mask) && mask >= 0 && mask <= 7 && (mask & 1) !== 0
  if (town?.bath === true)
    return read ? '旧浴券背面：中间那张，永远给你留着。' : '海岸汤雾窗里的三张椅，原来就在这里。'
  return read ? '《潮声以前》里的澡篮，就搁在中间。' : '汐风旧书店藏画：海岸汤前的三张长椅。'
}

function atPrint(s) {
  return (
    s.mode === 'walk' &&
    !s.region &&
    !s.express &&
    !s.panel &&
    !s.photo &&
    !s.hidden &&
    s.waiting === -1 &&
    s.near?.id === 'seawall'
  )
}

// Apply the returned patch only when the visitor presses the normal action key.
// Deliberately leave x/z, movement, the held item, camera mode and pocket alone.
export function seawallView(s) {
  if (s.seawall || !atPrint(s)) return { seawall: false }
  return {
    seawall: true,
    yaw: Math.atan2(s.x - benchX, s.z - benchZ),
    pitch: -0.065,
  }
}
export function seawallReading(s) {
  return s.seawall === true && atPrint(s)
}

// Render once on open in #hud. A small print leaves the actual bench in view;
// the existing action button puts it away. Swiping through the paper still turns.
export function seawallCard(town) {
  return `<figure id="seawallPrint" role="status" style="position:absolute;pointer-events:none;
    margin:0;top:clamp(107px,min(31.5vh,36vw),156px);left:max(var(--edge),env(safe-area-inset-left));
    width:clamp(126px,min(56vw,42vh),304px);padding:4px;background:#fff1d5;
    color:#4f3a35;box-shadow:0 3px 11px #251a2759;font:600 clamp(12px,1.6vw,15px)/1.28 var(--serif)">
    <svg viewBox="0 0 352 136" width="100%" role="img" aria-label="旧海堤上并排的三张长椅，中间搁着澡篮，远处立着红白灯塔。">
    ${print.map(([color, path]) => `<path fill="${color}" d="${path}"/>`).join('')}</svg>
    <figcaption style="padding-top:2px">${seawallStory(town)}</figcaption></figure>`
}

function printPlate() {
  return painted(
    'old-seawall:three-benches',
    440,
    220,
    (c) => {
      c.fillStyle = '#fff1d5'
      c.fillRect(0, 0, 440, 220)
      c.fillStyle = '#2d5758'
      c.fillRect(8, 7, 424, 41)
      lettering(c, '海岸通　・　昔の絵', 135, 27, 24, '#fff1d5', 700, 'serif', 232)
      lettering(c, '汐風古書店 × 海岸湯', 337, 28, 16, '#f7d89c', 600, 'jp', 170)
      c.save()
      c.translate(9, 49)
      c.scale(1.2, 1.2)
      for (const [color, path] of print) {
        c.fillStyle = color
        c.fill(new Path2D(path))
      }
      c.restore()
    },
    0.12,
    0.64,
  )
}

// Fixed display on the landward edge. The seaward path remains clear, including
// the existing resident route, and its prompt never overlaps the bench prompt.
export function buildOldSeawall() {
  at(boardX, 0, boardZ, pi - 0.18, () => {
    const cedar = '#755045',
      bronze = '#3e6060'
    for (const side of [-1, 1]) {
      const x = side * 0.64
      box(x, 0.83, 0, 0.115, 1.66, 0.12, cedar)
      box(x, 0.12, 0, 0.19, 0.24, 0.21, '#a19987')
      box(x, 0.29, 0, 0.134, 0.1, 0.135, bronze)
      box(x, 1.72, 0, 0.122, 0.17, 0.16, cedar)
    }
    box(0, 1.245, 0.035, 1.59, 0.855, 0.103, cedar)
    plane(0, 1.245, 0.092, 1.5, 0.75, printPlate())
    box(0, 0.797, 0.07, 1.63, 0.063, 0.202, '#a16a4b')
    box(0, 1.771, 0.02, 1.743, 0.075, 0.39, bronze, undefined, 0.093)
    box(0, 1.75, 0.216, 1.736, 0.054, 0.025, '#6b9890')
    collider(0, 0.026, 1.61, 0.29)
    action(0, 1.36, 1.17, 'seawall', '对照海堤旧画')
  })
}
