import { bunch, mug } from './decor.js'
import * as T from 'three'
import { packageModel } from './market.js'
import { stations, goods } from './journey.js'
import { clockText } from './climate.js'
import { moving, canvas, lettering, glowMat, texture, sin, cos, clamp, oval, box, rod } from './kit.js'

// Swap the sealed package for the actual food while the hand rises.
function portion(g) {
  if (g.drink) return packageModel(g, true)
  if (g.type === 'rice') {
    const sakura = g.variant === 5
    for (let j = 0; j < 8; j++) {
      const w = 0.085 - j * 0.009,
        y = 0.027 + j * 0.017
      oval(0, y, 0, w, 0.032, 0.045, sakura ? '#ffe4db' : '#fff8e5')
      for (let k = -4; k <= 4; k++) {
        const x = k * w * 0.206
        oval(
          x,
          y + 0.004 * sin(k + j * 2),
          0.045 * Math.sqrt(1 - (x / w) ** 2),
          0.008,
          0.004,
          0.003,
          (k + 4 + j * 5) % 9 === 1 ? (sakura ? '#cf7381' : '#554846') : '#fffcde',
          undefined,
          0,
          0,
          k + j,
        )
      }
    }
    box(0, 0.041, 0.044, 0.071, 0.086, 0.009, '#273139')
    if (sakura)
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4
        oval(
          0.014 * sin(a),
          0.114 + 0.014 * cos(a),
          0.047,
          0.009,
          0.013,
          0.004,
          '#ef7990',
          undefined,
          0,
          0,
          -a,
        )
      }
  } else if (g.type === 'chips') {
    for (let i = 0; i < 3; i++)
      oval(
        0,
        0.093 + i * 0.011,
        i * 0.011,
        0.044,
        0.058,
        0.007,
        i === 2 ? '#ffdb81' : '#ebac50',
        undefined,
        0.1,
        0,
        i * 0.29,
      )
    for (let j = 0; j < 17; j++)
      oval(0.025 * sin(j * 7), 0.113 + 0.036 * cos(j), 0.032, 0.003, 0.002, 0.001, '#827443')
  } else {
    for (const k of [-1, 1]) {
      rod([0.067, -0.048, k * 0.025], [-0.05, 0.131, k * 0.018], 0.0046, '#c48450', 0.003)
      oval(-0.093, 0.152, k * 0.008, 0.024, 0.011, 0.007, '#e55b32', undefined, 0, k * 0.42, -0.55)
    }
    for (let j = 0; j < 9; j++)
      oval(
        -0.079 + j * 0.012,
        0.135 - 0.002 * j,
        0.001,
        0.016,
        0.019,
        0.019,
        j % 2 ? '#f4b441' : '#ee9b33',
      )
  }
}

function ticket() {
  const paper = canvas(704, 376, () => {})
  const map = texture(paper)
  const face = new T.Mesh(
    new T.PlaneGeometry(0.178, 0.095),
    new T.MeshLambertMaterial({
      map,
      emissiveMap: map,
      emissive: 0x939393,
      side: T.DoubleSide,
    }),
  )
  let last = ''
  function print(t) {
    const text = stations[t.from] + '　→　' + stations[t.to]
    if (last === text + t.minute) return
    last = text + t.minute
    const c = paper.getContext('2d')
    const ink = '#263a40',
      red = '#b44251'
    c.fillStyle = '#fff0cf'
    c.fillRect(0, 0, 704, 376)
    c.fillStyle = '#f9e5c6'
    for (let y = 0; y < 380; y += 40)
      for (let x = 0; x < 740; x += 40) {
        c.beginPath()
        c.arc(x, y, 18, 0, Math.PI * 2)
        c.fill()
      }
    c.fillStyle = red
    c.fillRect(0, 0, 704, 72)
    lettering(c, '桜 川 線　 SAKURA LINE', 281, 37, 34, '#fff8e8', 800, 'jp')
    lettering(c, '普通乗車券', 131, 116, 28, ink, 800, 'jp')
    lettering(c, text, 261, 188, 52, ink, 900, 'jp', 435)
    lettering(c, '当日限り有効   /   ' + clockText(t.minute) + ' 発', 245, 267, 29, ink, 700, 'jp')
    lettering(c, '桜川町　✿　春の散歩', 240, 330, 29, red, 700, 'jp')
    c.fillStyle = ink
    for (let j = 0; j < 34; j++) c.fillRect(567 + j * 3.5, 267, 1 + (j % 3), 72)
    c.fillStyle = red
    for (let j = 0; j < 23; j++) c.fillRect(556, j * 17, 3, 8)
    c.strokeStyle = red
    c.lineWidth = 5
    c.beginPath()
    c.arc(631, 164, 60, 0, Math.PI * 2)
    c.stroke()
    lettering(c, '桜', 631, 161, 60, red, 900, 'serif')
    map.needsUpdate = true
  }
  return { face, print }
}

export function provisions() {
  const holder = new T.Group()
  const itemMaterial = new Map()
  function prepare(build) {
    const part = moving(build)
    part.traverse((o) => {
      if (!o.material) return
      // Private materials keep the close-up depth offset off the store shelves.
      if (!itemMaterial.has(o.material))
        itemMaterial.set(o.material, glowMat(0.28, 0.46, { map: o.material.map }))
      o.material = itemMaterial.get(o.material)
      o.castShadow = false
    })
    holder.add(part)
    return part
  }
  const models = goods.map((g) => prepare(() => packageModel(g)))
  const portions = goods.map((g) => prepare(() => portion(g)))
  const paper = ticket()
  holder.add(paper.face)
  models.push(
    paper.face,
    prepare(() => mug()),
    prepare(() => mug(true)),
  )
  for (let i = 0; i < 3; i++) models.push(prepare(() => bunch(i, 0.62, true)))
  const all = [...models, ...portions]
  holder.traverse((o) => o.layers.set(3))
  return {
    holder,
    show(s, arms) {
      const trip = s.mode === 'ride' && s.trip.scenic && s.t - s.trip.boarded < 3.5 ? s.trip : null
      const item = trip ? { id: 8, since: trip.boarded } : s.item
      holder.visible = !!item && !s.petView && !s.photo
      if (!holder.visible) return null
      const t = s.t - item.since,
        left = s.lift > 0.02
      const arm = arms[left ? 0 : 1],
        side = arm.side
      if (holder.parent !== arm.palm) arm.palm.add(holder)
      const eat = item.kind === 'eat'
      const model = (eat && item.id < 8 ? portions : models)[item.id],
        g =
          goods[item.id] ||
          (item.id === 8 ? null : item.id < 11 ? { drink: true, type: 'cup' } : { type: 'flowers' })
      for (const part of all) part.visible = part === model
      const drink = g?.drink
      const dims = {
        cup: [1, 1, 1, -0.018, -0.038, 0],
        flowers: [1, 1, 1, -0.019, -0.034, 0],
        rice: [0.79, 0.79, 0.57, -0.041, -0.033, -0.006],
        meal: [0.77, 0.79, 0.78, -0.082, 0.019, -0.022],
        bite: [0.82, 0.82, 0.7, -0.018, -0.029, -0.006],
        chips: [0.8, 0.8, 0.61, -0.041, -0.042, -0.012],
        drink: [0.58, 0.72, 0.58, -0.007, -0.054, 0],
        milk: [0.54, 0.64, 0.57, -0.007, -0.064, 0],
        ticket: [1, 1, 1, -0.069, 0.045, 0.002],
      }
      const [w, h, d, x, y, z] = dims[eat && !drink ? 'bite' : g?.type || 'ticket']
      model.scale.set(w, h, d)
      model.position.set(x * side, y, z)
      model.rotation.set(!eat && g?.type === 'meal' ? 0.89 : 0, -side * (drink ? 0.74 : 0.46), 0, 'YXZ')
      if (!g) paper.print(trip || s.pocket.ticket)
      const timeLeft = eat ? 1.54 - t : trip ? 3.5 - t : 99
      const lift = s.quietMotion ? 1 : T.MathUtils.smoothstep(Math.min(t, timeLeft), 0, 0.36)
      const taste =
        eat && !s.quietMotion ? Math.max(0, sin(clamp((t - 0.19) / 1.02, 0, 1) * Math.PI)) : 0
      return { side, lift, taste, drink, id: item.id }
    },
  }
}
