import { covered } from './shelter.js'
import { resident } from './people.js'
import { angle } from './puppet.js'
import { clamp, pi, TAU, cos, sin, mix, obstacles } from './kit.js'
import { heightAt } from './places.js'

// Stops are in town metres. Optional fields describe a rest, what to face,
// and the activity there. Keep paths on their own side of the railway.
const left = -pi / 2,
  right = pi / 2
const plans = [
  [
    '美咲',
    '花店店员',
    'bob',
    '#eb897d',
    '#35446b',
    '#543344',
    'skirt tote',
    0.976,
    '我给花店订的花还没到，先来买个饭团。',
    '沿着这条小路往西走，过桥就是最好的赏花位置。',
    [
      [-4.8, 10.55],
      [-8.98, 10.6],
      [-8.98, 5.94],
      [-7.24, 5.56, 6, pi, '挑选商品'],
      [-8.93, 5.53],
      [-10.44, 5.27, 3.5, left, '结账'],
      [-8.93, 5.85],
      [-8.93, 7.68],
      [-9.38, 10.6],
      [-14.77, 10.6, 4.8, left, '等人'],
      [-9.77, 9.46],
      [-6.81, 9.56, 4, pi, '看猫'],
    ],
  ],
  [
    '悠人',
    '学生',
    'short',
    '#374c73',
    '#49617c',
    '#382e3b',
    'pack',
    1.035,
    '刚下课，去海边看看今天的帆船。',
    '从这里能看到雪山。等电车经过再按快门试试。',
    [
      [1.97, 7.78],
      [1.95, 11.31, 1.3, left, '等过街'],
      [-1.48, 11.31],
      [-1.53, -12.9],
      [-1.55, -25, 3.4, pi, '眺望'],
      [-1.51, -13.45],
      [2.1, -13.45],
      [2.1, 4.55, 2.9, right, '看电车'],
    ],
  ],
  [
    '葵',
    '店员',
    'bun',
    '#fbf4db',
    '#293953',
    '#393042',
    'clerk',
    1.015,
    '欢迎光临！盐渍樱花饭团就在中间的冷柜边。',
    '刚出锅的炸鸡在收银台旁，给你留了热的。',
    [
      [-12.53, 5.19, 7.6, right, '值班'],
      [-12.64, 4.61, 4, right, '整理热食'],
      [-12.64, 5.35, 5.2, right, '值班'],
    ],
  ],
  [
    '凉',
    '上班族',
    'short',
    '#536787',
    '#343846',
    '#312e40',
    'case specs',
    1.074,
    '下一班车到了我再走，你先上吧。',
    '我喜欢坐在靠窗的位置，能看见整条樱花街。',
    [
      [9.083, -0.38, 3, left, '候车'],
      [9.11, -6.07, 4.4, pi, '看站牌'],
      [9.09, -2.8, 6, left, '候车'],
      [9.05, 1.51, 4.1, left, '看电车'],
    ],
  ],
  [
    '小春',
    '摄影爱好者',
    'pony',
    '#d5ac64',
    '#536b85',
    '#694137',
    'straw pack',
    0.965,
    '桥上风大，花瓣落在水里特别好看。',
    '等灯笼亮起来再拍一张吧。',
    [
      [-21.14, 10.42],
      [-25.67, 10.4, 6.5, pi, '赏樱'],
      [-30.37, 10.36],
      [-33.32, 10.43],
      [-33.32, 4.31, 6, right, '赏樱'],
      [-33.27, 11.65],
      [-28.62, 11.72, 5, 0, '看水面'],
      [-20.69, 11.76],
      [-20.71, 6.4, 4, left, '赏樱'],
    ],
  ],
  [
    '千代',
    '散步的邻居',
    'bun',
    '#8573a0',
    '#513c63',
    '#867a80',
    'tote specs skirt',
    0.939,
    '小时候，这座神社前面还是一条土路呢。',
    '听听风吹过绳铃的声音。',
    [
      [34.17, 8.42],
      [34.25, -2.27, 7, pi, '参拜'],
      [35.8, -2.27],
      [35.79, 13.5, 3, left, '休息'],
      [34.21, 13.53],
    ],
  ],
  [
    '翔太',
    '邮递员',
    'short',
    '#cb4640',
    '#364464',
    '#3a3041',
    'cap pack',
    1.026,
    '这条街的红邮筒，傍晚还会收一次信。',
    '车站前的猫，每天都在这里等我呢。',
    [
      [-2.35, 24.7],
      [-2.36, 8.14],
      [-2.95, 7.57, 4.4, left, '收信'],
      [-2.2, 8.15],
      [-2.17, 31.62, 2.2, pi, '看街景'],
    ],
  ],
  [
    '纱织',
    '旅行者',
    'long',
    '#718a80',
    '#ab6747',
    '#483340',
    'skirt straw',
    1.01,
    '今天的海是薄荷色的。',
    '天色暗下来了，回去要经过灯塔。',
    [
      [-7, -39.12, 3.4, pi, '看海'],
      [-2.68, -38.79, 5.6, pi, '看海'],
      [-14.74, -38.9, 6.1, pi, '等船'],
    ],
  ],
  [
    '莲',
    '书店店员',
    'short',
    '#48939b',
    '#444b66',
    '#4c3434',
    'specs tote',
    1.016,
    '今天想读本短篇，刚好够坐两站。',
    '街角那片樱花又开了。',
    [
      [11.92, 7.47],
      [11.84, 13.15],
      [21.7, 13.15],
      [25.16, 13.1, 3.6, pi, '看街景'],
      [17.25, 12.42],
      [12.09, 12.54],
      [12.05, 8.1, 6, left, '看电车'],
    ],
  ],
  [
    '铃',
    '美术生',
    'pony',
    '#fff1cd',
    '#40567a',
    '#674539',
    'skirt pack',
    0.96,
    '今天在画河边的房子，你觉得屋顶该用什么颜色？',
    '晚上的灯影像一串橘子。',
    [
      [-20.8, -8.41],
      [-20.86, -16.18],
      [-27.78, -16.16, 7.4, 0, '看水面'],
      [-32.94, -16.17],
      [-33.51, -10.32, 4.4, right, '赏樱'],
      [-33.45, -17.16],
      [-20.75, -17.14],
    ],
  ],
  [
    '健二',
    '钓鱼人',
    'short',
    '#577251',
    '#65564c',
    '#92817c',
    'cap specs',
    1.015,
    '早晨来海岸通，能看见渔船进港。',
    '海湾里最后一艘帆船还没走。',
    [
      [8.9, -28.88, 5, left, '候车'],
      [8.97, -33.11],
      [9.04, -38.65, 8, pi, '看海'],
      [13.1, -38.52, 5.6, pi, '看海'],
      [9.03, -38.3],
    ],
  ],
  [
    '奈绪',
    '咖啡师',
    'bob',
    '#ce9054',
    '#55494c',
    '#3c3239',
    'tote',
    0.975,
    '花见坂下车，沿街走就能闻到咖啡香。',
    '今天的小店快打烊了。',
    [
      [8.94, 32.11, 7, left, '候车'],
      [8.91, 39.6],
      [9.1, 43.74, 4, 0, '休息'],
      [9.04, 37.54, 5, left, '看电车'],
    ],
  ],
  [
    '晴',
    '大学生',
    'short',
    '#55749c',
    '#303b59',
    '#302736',
    'pack cap',
    1.055,
    '这条街骑自行车很舒服。',
    '走吧，去看看神社的灯。',
    [
      [25.41, -9],
      [25.52, 10.6],
      [25.45, 22.17, 6, right, '等人'],
      [26.45, 19.4],
      [26.64, -15.7, 5, left, '眺望'],
    ],
  ],
  [
    '澪',
    '甜点师',
    'long',
    '#af5974',
    '#79445b',
    '#483a4b',
    'skirt',
    0.99,
    '今年的樱花开得早，正好试做樱花大福。',
    '桥上的灯已经亮了。',
    [
      [-17.72, 5.11],
      [-17.72, 10.19],
      [-11.4, 10.24, 4, pi, '看橱窗'],
      [-17.5, 11.42],
      [-17.5, 24.55, 4.8, 0, '散步'],
    ],
  ],
  [
    '修',
    '车站职员',
    'short',
    '#34466a',
    '#30364f',
    '#332c3c',
    'cap',
    1.044,
    '樱川町站到了。乘车时请留意脚下。',
    '今天的夜樱专列照常运行。',
    [
      [8.29, -5.45, 2.8, left, '巡视站台'],
      [8.29, 1.36, 6, pi, '巡视站台'],
      [8.29, -2.09, 4, left, '看电车'],
    ],
  ],
]

export function townLife() {
  const locals = plans.map(([name, job, style, coat, pants, hair, props, size, day, night, path], i) => {
    const o = {
      style,
      coat,
      pants,
      hair,
      size,
      offset: i * 2.739 + 0.8,
      rainColor: ['#fdb8bf', '#98c9ea', '#e8eef2', '#c8e4e8', '#eee5ab', '#bdb2ec'][i % 6],
      trim: ['#b62f4c', '#d99554', '#e26746', '#466a78'][i % 4],
      skin: ['#ffdbc1', '#f6c7a6', '#ffd5b4', '#edb48a'][i % 4],
      iris: ['#975a38', '#527478', '#9a5b39', '#665485'][i % 4],
    }
    for (const tag of props.split(' ')) {
      if (['pack', 'case', 'tote'].includes(tag)) o.bag = tag
      else if (['cap', 'straw'].includes(tag)) o.hat = tag
      else o[tag] = true
    }
    const [x, z, wait = 0, face, activity = '散步'] = path[0]
    const yaw = face ?? Math.atan2(path[1][0] - x, path[1][1] - z)
    return {
      name,
      job,
      day,
      night,
      path,
      x,
      z,
      y: 0,
      yaw,
      wait,
      face,
      activity,
      index: 0,
      walk: 0,
      phase: o.offset,
      canopy: 0,
      resting: false,
      restHour: o.clerk || name === '修' ? 0 : 19.5 + ((i * 7) % 13) * 0.33,
      refuge: { 美咲: 3, 健二: 0, 奈绪: 0, 凉: 2 }[name],
      pace: o.clerk ? 0.64 : 1.04 + ((i * 7) % 11) * 0.043,
      clerk: o.clerk,
      talk: -1,
      since: -1,
      ...resident(o),
    }
  })
  const actions = {
    挑选商品: '给店里的大家带点午饭，你也试试樱花饭团吧。',
    结账: '我把零钱放哪儿了……啊，在袋子里！',
    整理热食: '刚做好的炸鸡，小心烫哦。',
    看猫: '它听见自动门的声音就会抬头，你看。',
    看电车: '听，是车轮压过铁轨接缝的声音。',
    收信: '今天最后一趟收信，正好赶上。',
    赏樱: '别动，花瓣落在你肩膀上了。',
    参拜: '我刚许了一个小小的心愿。',
  }
  const store = (x, z) => x < -4.17 && x > -13.81 && z < 6.85 && z > -0.09
  // Try both sides of a pedestrian before stopping in a narrow aisle.
  // Check the full detour against solid scenery, rails and the river.
  function bypass(f, s, ux, uz, side) {
    if (f.clerk) return
    for (const k of [side, -side]) {
      const x = s.x + k * uz * 0.83 + ux * 0.36,
        z = s.z - k * ux * 0.83 + uz * 0.36
      let ok = true
      for (let j = 1; j <= 8; j++) {
        const a = mix(f.x, x, j / 8),
          b = mix(f.z, z, j / 8)
        if (
          Math.abs(a - 5.73) < 2.14 ||
          b < -39.89 ||
          Math.abs(a + 27) < 5.2 ||
          obstacles.some((o) => Math.abs(a - o.x) < o.w + 0.28 && Math.abs(b - o.z) < o.d + 0.28) ||
          locals.some((g) => !g.resting && g !== f && Math.hypot(a - g.x, b - g.z) < 0.59)
        ) {
          ok = false
          break
        }
      }
      if (ok) return [x, z]
    }
  }
  function tick(s, dt) {
    for (const f of locals) {
      const raining = s.rain > 0.128
      const distanceToEye = Math.hypot(f.x - s.x, f.z - s.z)
      const closing = f.restHour && (s.minute > f.restHour * 60 || s.minute < 337)
      // Change shifts beyond the near field so nobody disappears mid-greeting.
      if ((s.t > f.talk && distanceToEye > 10) || s.t < 0.1) f.resting = !!closing
      if (f.resting) continue
      const underRoof = !!covered(f.x, f.z)
      const outside = raining && !f.clerk && !underRoof
      f.canopy = clamp(f.canopy + dt * (outside ? 2.44 : -3.92), 0, 1)
      const waitingOutRain = raining && f.index === f.refuge && underRoof && !f.via
      let heading = f.yaw,
        distance = 0
      const talking = s.t < f.talk
      const customer =
        f.clerk && store(s.x, s.z) && s.x > -11.39 && s.x < -9.91 && s.z > 4.05 && s.z < 6.68
      const stop = f.path[f.index]
      if (talking) heading = Math.atan2(s.x - f.x, s.z - f.z)
      else if (customer) {
        // Leave the warmer, step up to the register, then resume stocking.
        const dx = -12.53 - f.x,
          dz = 5.19 - f.z,
          len = Math.hypot(dx, dz)
        distance = Math.min(len, 0.88 * dt)
        if (len > 0.001) {
          f.x += (distance * dx) / len
          f.z += (distance * dz) / len
        }
        heading = Math.atan2(s.x - f.x, s.z - f.z)
        f.activity = '接待顾客'
      } else if (waitingOutRain) {
        heading = stop[3] ?? f.yaw
        f.activity = '避雨'
        f.wait = 0
      } else if (f.wait > 0) {
        f.wait -= dt * (outside && f.refuge !== undefined ? 5 : 1)
        if (f.activity === '候车' && Math.abs(s.rail.z - f.z) < 15 && s.rail.travel) {
          heading = Math.atan2(5.73 - f.x, s.rail.z - f.z)
          f.wait = Math.max(f.wait, 0.65)
        } else heading = stop[3] ?? f.yaw
      } else {
        const next = (f.index + 1) % f.path.length
        const [x, z, pause = 0, , state = '散步'] = f.via || f.path[next]
        const dx = x - f.x,
          dz = z - f.z,
          len = Math.hypot(dx, dz)
        if (len < 0.035) {
          if (f.via) f.via = null
          else f.index = next
          f.wait = pause * (1 + 0.09 * sin(s.t + f.phase))
          f.activity = state
        } else {
          heading = Math.atan2(dx, dz)
          let speed = f.pace * clamp(1.43 - Math.abs(angle(heading - f.yaw)) * 0.77, 0, 1)
          if (outside) speed *= f.refuge !== undefined ? 1.86 : 1.14
          if (pause) speed *= clamp(len * 2.91, 0.34, 1)
          const forward = ((s.x - f.x) * dx + (s.z - f.z) * dz) / len
          const aside = ((s.x - f.x) * dz - (s.z - f.z) * dx) / len
          if (s.mode === 'walk' && forward > 0 && forward < 1.16 && Math.abs(aside) < 0.53) {
            speed *= clamp((forward - 0.595) * 2.3, 0, 1)
            if (speed < 0.06) heading = Math.atan2(s.x - f.x, s.z - f.z)
            if (!f.via && len > 2.85 && !store(f.x, f.z) && s.speed < 0.3 && !(s.t < f.retry)) {
              f.via = bypass(f, s, dx / len, dz / len, aside < 0 ? 1 : -1)
              f.retry = s.t + 1.8
            }
          }
          for (const g of locals) {
            if (g.resting || f === g || Math.abs(f.x - g.x) > 0.78 || Math.abs(f.z - g.z) > 0.78) continue
            if (
              (g.x - f.x) * dx + (g.z - f.z) * dz > 0 &&
              Math.hypot(g.x - f.x, g.z - f.z) < 0.55 &&
              g.walk < 0.1
            )
              speed = 0
          }
          distance = Math.min(len, speed * dt)
          f.x += (dx / len) * distance
          f.z += (dz / len) * distance
          f.activity = speed < 0.04 ? '停步' : f.clerk ? '整理柜台' : '步行'
        }
      }
      f.phase += (distance * TAU) / 1.34
      f.walk = mix(f.walk, clamp(distance / (dt * 1.1), 0, 1), 1 - Math.exp(-dt * 14))
      f.yaw += clamp(angle(heading - f.yaw), -dt * 4.4, dt * 4.4)
      f.y = store(f.x, f.z) ? 0.045 : heightAt(f.x, f.z) + 0.007
    }
  }
  function prompt(s, near) {
    let selected = null,
      best = 1.98
    for (const f of locals) {
      if (f.resting) continue
      const x = f.x - s.x,
        z = f.z - s.z,
        d = Math.hypot(x, z)
      if (d > (f.clerk ? 2.55 : 1.98) || d < 0.1 || store(f.x, f.z) !== s.inside) continue
      const dot = -(x * sin(s.yaw) + z * cos(s.yaw)) / d
      if (dot < 0.7) continue
      if (
        near &&
        !(f.clerk && dot > 0.88) &&
        !(near.id === 'snack' && d < 1.36 && dot > 0.9) &&
        !(near.id.startsWith('rail') && d < 1.24 && dot > 0.94)
      )
        continue
      const score = d * (1.28 - dot)
      if (score < best) {
        selected = { name: '和' + f.name + '打招呼', id: 'resident', person: f }
        best = score
      }
    }
    return selected || near
  }
  function talk(f, s) {
    f.since = s.t
    f.talk = s.t + 3.35
    f.retry = f.talk + 0.4
    if (s.rain > 0.14) {
      const words = f.clerk
        ? '外面雨大，进来暖暖身子吧。'
        : f.activity === '避雨'
          ? '我在这里等雨小一点，一起吗？'
          : f.canopy > 0.5
            ? s.shade
              ? '雨声这么轻，电车还没到就能听见车铃了。'
              : '小心脚下的水洼，别忘了撑伞。'
            : '屋檐下还有位置，过来躲一会儿雨吧。'
      return f.name + ' · ' + words
    }
    return f.name + ' · ' + (actions[f.activity] || (s.target === 2 ? f.night : f.day))
  }
  function draw(s) {
    for (const f of locals) {
      const d = Math.hypot(s.x - f.x, s.z - f.z)
      f.body.visible = !f.resting && d < (s.low ? 28 : 42) && d > 0.33
      if (f.body.visible) f.pose(f, s)
    }
  }
  function describe(s) {
    return locals
      .filter((f) => !f.resting && Math.hypot(s.x - f.x, s.z - f.z) < 18)
      .map((f) => ({
        name: f.name,
        role: f.job,
        umbrella: f.canopy > 0.5,
        x: +f.x.toFixed(2),
        z: +f.z.toFixed(2),
        action: f.talk > s.t ? '打招呼' : f.activity,
      }))
  }
  return { tick, prompt, talk, draw, describe, locals }
}
