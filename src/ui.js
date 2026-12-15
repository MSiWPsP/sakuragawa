import { aobaMap, atAoba, onAobaPath, shop, inShop } from './aoba-walk.js'
import { seawallReading, seawallCard } from './old-seawall.js'
import { views, localZ, stage } from './express.js'
import { stations } from './journey.js'
import { rooms } from './visits.js'
import { clockText, setMinute, weatherNames } from './climate.js'
import { sights, remaining } from './walk.js'
import { audio } from './sound.js'
import { trees } from './nature.js'
import { obstacles } from './kit.js'
import { outingUI } from './outing-ui.js'
const $ = (id) => document.getElementById(id)
const cloud = '<path d="M17 16H6a4.5 4.5 0 0 1-.3-9A6.2 6.2 0 0 1 17.6 8a4 4 0 1 1-.6 8Z"/>'
const icons = {
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  bath: '<path d="M2 13h20q-1 7-10 7T2 13zm5-3c2-3-2-4 0-7m5 7c2-3-2-4 0-7m5 7c2-3-2-4 0-7"/>',
  music:
    '<path d="M9 17V6l11-3v11M9 9l11-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="14" rx="3" ry="2.5"/>',
  cup: '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M7 6q-2-2 0-4m6 4q-2-2 0-4"/>',
  home: '<path d="M2 11 12 3l10 8M5 10v11h14V10M10 21v-7h4v7"/>',
  bag: '<rect x="4" y="7" width="16" height="14" rx="3"/><path d="M9 9V6a3 3 0 0 1 6 0v3M8 15h8"/>',
  rain: cloud + '<path d="m7 19-1 2m6-2-1 3m6-3-1 2"/>',
  storm: cloud + '<path fill="currentColor" d="M13 11 9 17h3l-1 5 5-7h-4z"/>',
  clearing:
    '<path d="M7 11a5 5 0 0 1 9-4M10 1v2M4 4l1 1m13-1-1 1M1 10h2M19 9h2"/><path d="M17 21H7a4 4 0 1 1 1-7.9 5.4 5.4 0 0 1 10 1A3.5 3.5 0 0 1 17 21Z"/>',
  auto: '<path d="M4 9A8.6 8.6 0 0 1 19 6l2 3M21 4v5h-5M20 15A8.6 8.6 0 0 1 5 18l-2-3m0 5v-5h5"/>',
  umbrella:
    '<path d="M2 13a10 10 0 0 1 20 0Q19 10 16 13Q12 10 8 13Q5 10 2 13ZM12 2v1m0 9v7a2.3 2.3 0 0 1-4.6 0"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  camera:
    '<path d="m8 5 1.4-2h5.2L16 5h3.5A2.5 2.5 0 0 1 22 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5v-10A2.5 2.5 0 0 1 4.5 5z"/><circle cx="12" cy="12.5" r="4.2"/><path d="M18.6 8.4h.1"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1"/>',
  moon: '<path d="M20.6 14.7A9.1 9.1 0 0 1 9.3 3.5a9.1 9.1 0 1 0 11.3 11.2ZM18 2v6m-3-3h6"/>',
  sunset: '<path d="M2 17h20M5 21h14M6 17a6 6 0 1 1 12 0M12 2v4M3 7l2 2m14 0 2-2"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  x: '<path d="m5 5 14 14M5 19 19 5"/>',
  flower:
    '<path d="M12 6C7-3 1 8 7 10-2 9 1 21 9 16c-4 9 10 9 6 0 8 5 11-7 2-6 6-2 0-13-5-4Z"/><circle cx="12" cy="12" r="2"/>',
  store: '<path d="M3 11V6l2-3h14l2 3v5M3 7h18m-17 4v10h16V11M8 20v-6h4v6M2 11h20"/>',
  train:
    '<rect x="5" y="2.5" width="14" height="15" rx="3"/><path d="M5 6h14M5 12h14M8 15h.1m7.8 0h.1M7 18l-3 4m13-4 3 4M7 20h10"/>',
  bridge: '<path d="M2 9q10-8 20 0M2 17q10-10 20 0M5 7v7m14-7v7M12 5v6M2 20q5-2 10 0t10 0"/>',
  shrine: '<path d="M2 3q10 3 20 0l-1 3H3ZM3 10h18M7 6 6 21M17 6l1 15M12 6v4M5 21h3m8 0h3"/>',
  water: '<path d="M2 12q3-3 6 0t6 0t7 0M2 18q3-3 6 0t6 0t7 0M8 8a4 4 0 1 1 8 0"/>',
}
const crest =
  '<svg viewBox="-32 -32 64 64">' +
  [0, 72, 144, 216, 288]
    .map(
      (a) =>
        '<g transform="rotate(' +
        a +
        ')"><path fill="#ffe2e6" d="M0-2Q-19-17-4-31L0-26 4-31Q19-17 0-2"/><path d="M0-2v-12" stroke="#f498ad" stroke-width="1.3"/><circle r="2" cy="-14" fill="#ee91a7"/></g>',
    )
    .join('') +
  '<circle r="4" fill="#fff1c8"/></svg>'
function icon(id) {
  return id === 'crest'
    ? crest
    : '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        icons[id] +
        '</svg>'
}
function mapArtwork() {
  let svg = '<rect width="270" height="180" x="-140" y="-41" fill="#d8dfbf"/>'
  function r(x, z, w, h, c, rx = 0) {
    svg +=
      '<rect x="' +
      x +
      '" y="' +
      z +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="' +
      rx +
      '" fill="' +
      c +
      '"/>'
  }
  r(-31, -43, 8, 95, '#8ac4cc')
  r(-34.41, -16.51, 1.85, 27.51, '#b2906a', 0.5)
  r(-35.05, -7.6, 2.2, 3.6, '#547868', 0.46)
  svg += '<text x="-34" y="-9.5" font-size="1.75" text-anchor="end" fill="#465845">河岸小亭</text>'
  r(-15.72, -36.12, 0.7, 0.74, '#9b5949', 0.12)
  r(15.4, 56.2, 23.6, 8, '#c89e75', 1)
  for (const x of [21.2, 33.1]) r(x - 1.5, 47, 3, 9.2, '#fffcf1')
  svg +=
    '<text x="27.2" y="63.5" font-size="2.15" text-anchor="middle" fill="#4a3a32">花見坂 展望休憩所</text>'
  for (let x of [-33.83, -19.45, 0, 10, 26, 35]) r(x - 1.9, -40.8, 3.8, 88, '#fffcf1')
  r(-3.14, -41, 6.28, 89, '#fffcf1')
  for (let z of [-38, -16.5, 12, 35, 45]) r(-43.85, z - 1.98, 87, 3.96, '#fffcf1')
  for (let z of [-16.5, 11, 35]) r(-32.17, z - 1.29, 10.34, 2.58, '#dd8770')
  r(4.49, -41, 2.44, 90, '#78756f')
  svg += '<path d="M5.71 -41V49" stroke="#f9f5e2" stroke-width="1.56" stroke-dasharray=".72 .62"/>'
  for (let o of obstacles)
    if (o.tag === 'house') r(o.x - o.w, o.z - o.d, o.w * 2, o.d * 2, '#c4ad98', 0.7)
  for (const house of rooms)
    r(house.cx - house.d / 2, house.z - house.w / 2, house.d, house.w, '#b5806c', 0.6)
  r(-13.84, -0.03, 9.58, 6.9, '#74b7a5', 0.59)
  r(29.7, -11.25, 10.6, 7.64, '#e28566', 0.39)
  for (let t of trees)
    if (t.x > -44 && t.x < 44) {
      svg +=
        '<circle cx="' +
        t.x +
        '" cy="' +
        t.z +
        '" r="' +
        1.59 * t.size +
        '" fill="' +
        (t.pink ? '#f2a8b4' : '#86b68d') +
        '" stroke="#ffffff9e" stroke-width=".19"/>'
    }
  return svg
}
const pointer =
  '<path d="M0 0-5-9Q0-11 5-9Z" fill="#de466b33"/><path d="m0-3.32-2.16 5.21 2.16-.8 2.16.8Z" stroke="#fff" stroke-linejoin="round" stroke-width=".62" fill="#d73d59"/>'
const skies = ['sun', 'sunset', 'moon']
export function controls(game) {
  const { s, command, warp } = game
  document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
  const townMap = mapArtwork() + aobaMap
  $('miniLand').innerHTML = townMap
  $('land').innerHTML =
    townMap +
    '<text x="0" y="-44" font-size="2.57" text-anchor="middle" fill="#387480" letter-spacing="1.16">桜 川 湾</text>'
  $('pointer').innerHTML = $('you').innerHTML = pointer
  const places = [...sights, ...rooms]
  function district(v) {
    $('map').classList.toggle('visiting', v)
    $('visitTab').setAttribute('aria-pressed', v)
    $('townTab').setAttribute('aria-pressed', !v)
    $('directions').textContent = v
      ? '选一栋建筑，到门口向前走即可进入。'
      : '选择地点即可前往，到访时自动盖章。'
  }
  $('visitTab').onclick = () => district(true)
  $('townTab').onclick = () => district(false)
  $('pins').innerHTML = places
    .map(
      (p, i) =>
        '<g transform="translate(' +
        (p.cx ?? p.x) +
        ' ' +
        p.z +
        ')" data-to="' +
        i +
        '"><circle r="3.493" stroke="#fffdfa" stroke-width=".549" fill="#cc5672"/><text fill="white" y="1.274" font-size="3.62" text-anchor="middle" font-weight="bold">' +
        (i < sights.length ? i + 1 : i - sights.length + 1) +
        '</text></g>',
    )
    .join('')
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do],[data-to]')
    if (!b) return
    b.blur?.()
    if (b.dataset.to !== undefined) warp(Number(b.dataset.to))
    else command(b.dataset.do === 'closePhoto' ? 'photo' : b.dataset.do)
    update()
  })
  $('timeline').addEventListener('input', (e) => {
    setMinute(s, +e.target.value)
    update()
  })
  $('overlay').addEventListener('click', (e) => {
    if (e.target === $('overlay')) {
      command('close')
      update()
    }
  })
  let before = {}
  function change(key, value, fn) {
    if (before[key] === value) return
    before[key] = value
    fn(value)
  }
  function update() {
    outingUI(s, change, icon)
    change('seawall', seawallReading(s), (open) => {
      $('seawallLayer').innerHTML = open ? seawallCard(s.pocket.town) : ''
    })
    $('railStart').hidden = !!(
      s.panel ||
      s.region ||
      s.moved ||
      s.mode !== 'walk' ||
      s.item ||
      s.pocket.ticket ||
      s.pocket.receipt ||
      s.pocket.sips ||
      s.pocket.flowers != null
    )
    change('excursion', s.express ? 'train' : s.region, (v) => {
      document.body.toggleAttribute('data-express', !!s.express)
      $('miniLand').innerHTML = v
        ? '<rect x="-80" y="-80" width="160" height="160" fill="#b2c699"/><path stroke="#fff4e5" stroke-width="4" d="M-60 -16H60M-60 16H60M-16 -70V70"/><path stroke="#6d615b" stroke-width="2.1" d="M5.73 -70V70"/><path stroke="#fff" stroke-width="1" stroke-dasharray="1 1" d="M5.73 -70V70"/><rect x="7.6" y="-10" width="4" height="20" fill="#c55558"/>' +
          (v === 3 ? '<path d="M-38 -80V80" stroke="#7bc7da" stroke-width="20"/>' : '')
        : townMap
      $('locator').querySelector('.where span').innerHTML =
        '<kbd>M</kbd>' + (s.express ? '行程线路' : s.region ? '区域地图' : '小镇地图')
    })
    const playing = s.moved || !!s.item || s.mode === 'ride'
    change('body', [s.panel, s.target, s.locked, s.hidden, s.photo, playing].join(), () => {
      document.body.className = [
        s.target === 2 ? 'night' : '',
        s.locked ? 'lock' : '',
        s.hidden ? 'clear' : '',
        s.photo ? 'photo' : '',
        playing ? 'playing' : '',
      ].join(' ')
    })
    change(
      'time',
      [
        Math.floor(s.minute),
        s.target,
        s.skyMode,
        s.pace,
        s.weather,
        s.parasol,
        s.reflections,
        s.panel,
      ].join(),
      () => {
        const text = clockText(s.minute),
          glyph = s.skyMode === 'sun' ? skies[s.target] : s.skyMode
        $('clock').innerHTML = icon(glyph) + text + icon('down')
        $('phTime').innerHTML = icon(skies[s.target])
        $('clock').setAttribute('aria-expanded', s.panel === 'climate')
        $('reading').textContent = text
        $('forecast').textContent = weatherNames[s.skyMode] + (s.weather === 'auto' ? ' · 自动' : '')
        $('timeline').value = Math.floor(s.minute)
        $('timeline').setAttribute('aria-valuetext', text)
        $('parasol').hidden = !s.parasol && !['storm', 'rain'].includes(s.skyMode)
        $('parasol').setAttribute('aria-pressed', s.parasol)
        $('parasolText').textContent = s.parasol ? '收起雨伞' : '撑开雨伞'
        $('reflections').textContent =
          '倒影 · ' + { auto: '自动', on: '开启', off: '关闭' }[s.reflections]
        for (const b of document.querySelectorAll('.switches button,.forecast button'))
          b.setAttribute(
            'aria-pressed',
            b.dataset.do === 'sky-' + s.weather || b.dataset.do === 'pace-' + s.pace,
          )
      },
    )
    change('sound', audio.enabled, (v) => {
      $('audio').innerHTML = icon(v ? 'sound' : 'mute')
      $('audio').setAttribute('aria-pressed', v)
    })
    change(
      'zoom',
      s.fov,
      (v) =>
        ($('zoom').textContent =
          (Math.tan((31 * Math.PI) / 180) / Math.tan((v * Math.PI) / 360)).toFixed(1) + '×'),
    )
    change(
      'zone',
      (s.express ? stage(s.express.line, s.express.d) : s.region ? stations[s.region] : '') ||
        s.room?.name ||
        (inShop(s.x,s.z) ? shop.name : atAoba(s.x, s.z) ? '青叶村' : onAobaPath(s.x, s.z) ? '青叶村步道' : '') ||
        (s.z >= 47.28 && s.z <= 64.2 ? '花见坂展望休憩所' : '') ||
        (s.mode === 'ride'
          ? '樱川电车'
          : s.inside
            ? '春日便利店'
            : s.z < -34
              ? '海岸通'
              : s.x < -20
                ? '花见川岸'
                : s.x > 29 && s.z < 9 && s.z > -14
                  ? '樱川神社'
                  : sights[s.zone].name),
      (v) => ($('place').textContent = v),
    )
    change('panel', s.panel, (p) => {
      if (p === 'map') district(false)
      $('overlay').classList.toggle('open', !!p)
      $('overlay').classList.toggle('skyPanel', p === 'climate')
      for (let id of ['map', 'help', 'climate']) $(id).classList.toggle('open', id === p)
    })
    change('qty', s.low, (v) => ($('quality').textContent = '画质 · ' + (v ? '流畅' : '精细')))
    change('bob', s.quietMotion, (v) => ($('motion').textContent = '步行起伏 · ' + (v ? '关' : '开')))
    change('map', s.stamps, (v) => {
      $('total').textContent = v.toString(2).split('1').length - 1 + ' / 6'
      $('index').innerHTML = places
        .map(
          (p, i) =>
            '<button data-to="' +
            i +
            '" class="' +
            (v & (1 << i) ? 'done' : '') +
            '"><span class="seal">' +
            icon(p.icon) +
            '</span><div><b>' +
            (i < sights.length ? i + 1 : i - sights.length + 1) +
            '　' +
            p.name +
            '</b><small>' +
            p.tip +
            '</small></div></button>',
        )
        .join('')
    })
    change('position', s.x.toFixed(2) + ' ' + (s.region ? localZ(s) : s.z).toFixed(2), (v) => {
      $('miniLand').setAttribute(
        'transform',
        'translate(' + -s.x + ' ' + -(s.region ? localZ(s) : s.z) + ')',
      )
    })
    const spin = 'rotate(' + ((-s.yaw * 180) / Math.PI).toFixed(2) + ')'
    change('spin', spin, (v) => $('pointer').setAttribute('transform', v))
    if (s.panel === 'map') {
      $('land').ownerSVGElement.setAttribute('viewBox', s.z > 68 ? '-47 40 95 93' : '-51 -51 102 119')
      $('you').setAttribute('transform', 'translate(' + s.x + ' ' + s.z + ') ' + spin + ' scale(.72)')
    }
    const slip =
      s.fortune && s.t - s.fortuneTime < 5.4 && !s.photo && !s.hidden && s.toast === s.fortune
        ? s.fortune
        : ''
    change('fortune', slip, (v) => {
      const [rank, wish] = v.split(' · ')
      $('fortune').innerHTML = v
        ? '<div>桜川神社</div><small>御 神 籤</small><strong>' +
          rank +
          '</strong><p>' +
          wish +
          '</p><span>花</span>'
        : ''
    })
    const speech = s.t < s.until && s.toast === s.speech
    change('text', s.t < s.until && !slip ? s.toast : '', (v) => {
      const notice = $('notice')
      notice.classList.toggle('spoken', !!speech)
      notice.textContent = v
      if (speech && v.includes(' · ')) {
        const [who, words] = v.split(' · ')
        const badge = document.createElement('b')
        badge.textContent = who
        notice.replaceChildren(badge, document.createTextNode(words))
      }
    })
    const act = s.express
      ? '切换 · ' + views[(s.express.view + 1) % 4]
      : s.waiting >= 0
        ? '还有 ' + remaining(s) + ' 秒 · 取消候车'
        : s.mode === 'ride'
          ? s.trip.scenic && s.rail.travel
            ? s.trip.to === s.rail.i + s.rail.dir
              ? ''
              : '下一站下车'
            : '提前下车'
          : s.mode === 'sit'
            ? '起身'
            : speech && (s.near?.id === 'resident' || s.near?.id === 'cat')
              ? ''
              : s.near?.id.startsWith('rail')
                ? '选站乘车 · 镇内 / 跨区'
                : s.near?.name
    change('act', act || '', (v) => ($('action').innerHTML = v ? '<kbd>E</kbd>' + v : ''))
  }
  update()
  return update
}
