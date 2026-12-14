// Small, optional activities in the original town. Only the paper keepsakes
// persist. The arcade renders at browser time even when a panel pauses the town.
import { audio } from './sound.js'
import { savePocket } from './journey.js'

export const townVenues = {
  books: { label: '翻开旧书', seat: '坐在书桌前', icon: 'book', banner: '古書', accent: '#75452d' },
  bath: { label: '擦开雾窗', seat: '坐下泡脚', icon: 'bath', banner: '銭湯', accent: '#246579' },
  arcade: {
    label: '挑战电车停准',
    seat: '坐到机台前',
    icon: 'train',
    banner: '遊戯',
    accent: '#55347d',
  },
  school: { label: '弹放学曲', seat: '坐到课桌前', icon: 'music', banner: '学校', accent: '#276053' },
}
const books = [
  [
    '潮声以前',
    '最早的海堤只有三张长椅。提着澡篮的人都坐中间，把两边留给潮水和风。',
    '夹页上有一张褪色的浴券。去隔壁钱汤擦擦雾窗。',
  ],
  [
    '桥上的缺席者',
    '春天拍毕业照，总有个位置空着。后来老师把相机架在桥栏上，自己跑回了队伍。',
    '照片背面写着：桥西旧校舍，放学铃是 1 3 4 2。',
  ],
  [
    '末班的红灯',
    '司机停车总差一点。他说，再往前十公分，等车的小猫就看不到自己的倒影了。',
    '车票的背面盖着花见坂游戏厅的红印。试着停在白线十公分内。',
  ],
]
// Validate only this addition; a malformed souvenir must never invalidate a train ticket.
export function restoreDiary(p) {
  const j = p.town || {}
  p.town = {
    books: Number.isInteger(j.books) && j.books >= 0 && j.books <= 7 ? j.books : 0,
    bath: j.bath === true,
    bell: j.bell === true,
    best: Number.isInteger(j.best) && j.best >= 0 && j.best <= 500 ? j.best : null,
  }
}
export function townName(s) {
  const room = townVenues[s.room?.kind]
  return s.mode === 'sit' ? room.label : room.seat
}
export function townAction(s, op, panel) {
  const kind = s.room.kind,
    diary = s.pocket.town
  if (op === 'town' || op === 'menu') {
    s.outingGame = { page: -1, fog: true, notes: '', playing: false, stop: null }
    panel('venue')
    return
  }
  const game = s.outingGame
  if (!game || s.panel !== 'venue') return
  if (kind === 'books' && /^page[0-2]$/.test(op)) {
    game.page = Number(op.at(-1))
    diary.books |= 1 << game.page
    audio.cue('snap')
  } else if (kind === 'bath' && op === 'wipe') {
    game.fog = !game.fog
    if (!game.fog) diary.bath = true
    audio.cue(game.fog ? 'snap' : 'stamp')
  } else if (kind === 'school' && /^note[1-4]$/.test(op)) {
    const key = op.at(-1)
    const next = game.notes + key
    game.notes = '1342'.startsWith(next) ? next : key === '1' ? '1' : ''
    audio.cue('key' + key)
    if (game.notes === '1342') {
      diary.bell = true
      audio.cue('schoolBell')
    } else return
  } else if (kind === 'arcade' && op === 'brake') {
    if (!game.playing) {
      game.stop = null
      game.playing = true
      audio.cue('doors')
      return
    }
    // Score the exact position painted when the button was pressed.
    const car = document.querySelector('#outing .townCab')
    if (!car) return
    const track = car.parentElement.getBoundingClientRect()
    if (!track.width) return
    const marker = car.getBoundingClientRect()
    game.stop = Math.round(1000 * ((marker.x + marker.width / 2 - track.x) / track.width - 0.5))
    game.playing = false
    const distance = Math.abs(game.stop)
    diary.best = Math.min(diary.best ?? 500, distance)
    audio.cue(distance <= 10 ? 'reveal' : 'arrive')
  } else return
  savePocket(s)
}

const act = (op, label, cls = 'go') => `<button class="${cls}" data-do="visit-${op}">${label}</button>`
function pages(g, j) {
  const leaf = books[g.page]
  return `<div class="townShelf">${books.map(([name], i) => act('page' + i, `<small>0${i + 1}　${j.books & (1 << i) ? '✓' : '＋'}</small>${name}`, i === g.page ? 'selected' : '')).join('')}</div>
    <article class="townLeaf">${leaf ? `<b>《${leaf[0]}》</b><div>${leaf[1]}</div><em>${leaf[2]}</em>` : '<b>从架上挑一本吧。</b><div>这里的人不折书角，用车票、旧浴券和毕业照当书签。翻过的书会留在随身包的街角手帖里。</div>'}</article>`
}
function fog(g, j) {
  const prize = j.books & 1
  return `<button class="townWindow" data-do="visit-wipe" aria-label="${g.fog ? '擦开雾窗' : '重新起雾'}">
    <svg viewBox="0 0 340 147" aria-hidden="true"><rect width="340" height="147" fill="#efc0a1"/><circle cx="237" cy="58" r="32" fill="#fff3ce"/>
    <path d="M0 93L44 55 101 75 147 30 225 95 312 62 340 73V147H0" fill="#82788b"/>
    <path d="M114 62L147 30 182 60 160 51 150 57 135 48Z" fill="#fff4d7"/>
    <path d="M0 87H340V147H0Z" fill="#548692"/><path d="M0 127H340" stroke="#48616a" stroke-width="19"/>
    <path d="M214 90h45m-60 7h26m10 0h38m-55 8h33m-201 0h45" stroke="#f8d3a9" stroke-width="2"/>
    ${[38, 143, 248].map((x) => `<path transform="translate(${x} 109)" d="M0 0h48M3 0v10m42-10v10M0 -7h48" stroke="#492c37" stroke-width="4"/>`).join('')}
    <path d="M0 3H340M0 143H340M85 0V147M255 0V147" stroke="#5e4535" stroke-width="6"/></svg>
    ${g.fog ? '<strong>轻点玻璃，擦掉水汽</strong>' : ''}</button>
    <p>${g.fog ? '松木桶里水声细细的。玻璃后面，好像还藏着一张画。' : prize ? '三张长椅，和《潮声以前》写的一样。老浴券背面现出一行小字：中间那张，永远给你留着。' : '旧海堤的三张长椅。隔壁旧书店的《潮声以前》讲过它们的故事。'}</p>`
}
function arcade(g, j) {
  const result =
    g.stop == null
      ? '对准白线刹车 · 误差 10 厘米内为特等'
      : (Math.abs(g.stop) <= 10 ? '特等停靠！' : g.stop < 0 ? '还差' : '越过') +
        '　' +
        Math.abs(g.stop) +
        ' 厘米'
  return `<div class="townGame">
   <b>花見坂　/　停車位置</b>
   <div class="townRail"><i class="townCab ${g.playing ? 'rolling' : ''}" style="left:${50 + (g.stop ?? -430) / 10}%">▼</i></div>
   <output>${g.playing ? '当红色箭头对准中线，再按一次' : result}</output></div>
   ${act('brake', g.playing ? '刹车　·　E' : g.stop == null ? '发车　·　E' : '再开一班　·　E')}
   <p>免费游玩　/　最佳误差　${j.best == null ? '—' : j.best + ' cm'}</p>`
}
function classroom(g) {
  return `<div class="townBoard"><b>放課後　♪　17 : 00</b><div>${[1, 3, 4, 2].map((n, i) => `<span class="${i < g.notes.length ? 'on' : ''}">${n}</span>`).join('')}</div></div>
    <div class="townKeys">${['Do', 'Re', 'Mi', 'Sol'].map((v, i) => act('note' + (i + 1), `${i + 1}<br>${v}`, '')).join('')}</div>
    <p>${g.notes === '1342' ? '叮咚！教室外的晚风也跟着唱了起来。乐谱已夹进街角手帖。' : '照着黑板依次弹四个音。弹错就从 1 开始，放学铃响时再来听一次。'}</p>`
}
export function townPanel(s) {
  const r = s.room,
    venue = townVenues[r.kind]
  const sheet = { books: pages, bath: fog, arcade, school: classroom }[r.kind]
  return `<div class="pad townSheet" style="--accent:${venue.accent}"><small>桜川町　/　${r.jp}</small>
   <h1>${r.name}</h1>${sheet(s.outingGame, s.pocket.town)}<button class="textBtn" data-do="close">继续漫游</button></div>`
}
export function townKeepsakes(p) {
  const j = p.town
  const items = books.flatMap(([title], i) => (j.books & (1 << i) ? ['书签 · ' + title] : []))
  if (j.bath) items.push('浴券 · 海堤的长椅')
  if (j.best != null) items.push('停准成绩票 · 最佳误差 ' + j.best + ' cm')
  if (j.bell) items.push('放学曲 · 1 3 4 2')
  return items.length
    ? `<details class="townJournal"><summary>街角手帖 · ${items.length} / 6</summary>${items.map((v) => `<p>✿　${v}</p>`).join('')}</details>`
    : ''
}
