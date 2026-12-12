import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const executable = process.env.FFMPEG || 'ffmpeg'
const fps = 30,
  seconds = 32
const out = 'qa/movie'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, offline: true })
page.on('pageerror', (e) => console.error(e))
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text())
})
await page.addInitScript((duration) => {
  // Schedule the town's own Web Audio events against the video time line.
  window.movieTime = 0
  window.AudioContext = class {
    constructor() {
      const mixer = new OfflineAudioContext(1, 48000 * duration, 48000)
      Object.defineProperty(mixer, 'currentTime', {
        get() {
          return window.movieTime
        },
      })
      mixer.resume = async () => {}
      window.music = mixer
      return mixer
    }
  }
}, seconds)
const run = (args, opt = {}) => {
  const proc = spawn(executable, ['-loglevel', 'error', '-y', ...args], {
    windowsHide: true,
    stdio: ['pipe', 'ignore', 'inherit'],
    ...opt,
  })
  proc.done = once(proc, 'exit').then(([code]) => {
    if (code !== 0) throw new Error('ffmpeg exit ' + code)
  })
  return proc
}
let ff
try {
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.waitForFunction(() => !!window.render_game_to_text)
  await page.evaluate(() => advanceTime(0))
  await page.waitForTimeout(800)
  await page.evaluate(() => {
    const key = (code, on = true) =>
      window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }))
    const tap = (code) => {
      key(code)
      key(code, false)
    }
    const go = (i) => {
      tap('KeyM')
      advanceTime(0)
      document.querySelector('#index [data-to="' + i + '"]').click()
      advanceTime(2)
    }
    const ease = (u) => {
      u = Math.min(1, Math.max(0, u))
      return u * u * (3 - 2 * u)
    }
    // Use real mouse events from Playwright for look input. Keys remain held across fixed steps.
    window.direct = (frame) => {
      const t = (window.movieTime = frame / 30)
      if (frame === 0) tap('KeyV')
      if (frame === 33) key('KeyW')
      if (frame === 119) key('KeyW', false)
      if (frame === 150) {
        go(1)
        key('KeyW')
      }
      if (frame === 181) key('KeyW', false)
      if (frame === 234) tap('KeyE')
      if (frame === 285) {
        go(0)
        advanceTime(17000)
      }
      if (frame === 432) {
        go(0)
        go(2)
        tap('KeyE')
        advanceTime(1780)
        tap('KeyH')
      }
      if (frame === 597) {
        go(4)
        key('KeyW')
      }
      if (frame === 692) key('KeyW', false)
      if (frame === 732) {
        go(5)
        tap('KeyT')
        tap('KeyH')
      }
      if (frame === 834) {
        go(3)
        key('KeyW')
        advanceTime(1930)
        key('KeyW', false)
        advanceTime(350)
        tap('KeyT')
        tap('KeyE')
        tap('KeyH')
      }
      let yaw = 0.015,
        pitch = 0.105
      if (t < 5) {
        yaw += 1.021 * ease((t - 1.48) / 3.665)
        pitch -= 0.134 * ease((t - 1.25) / 3.4)
      } else if (t < 9.5) {
        yaw = 0.078 - 1.077 * ease((t - 5.7) / 1.974)
        pitch = 0.069 - 0.734 * ease((t - 5.81) / 1.9)
      } else if (t < 14.4) {
        yaw = -0.113 - 1.622 * ease((t - 9.81) / 4.632)
        pitch = 0.071 - 0.111 * ease((t - 9.96) / 4.05)
      } else if (t < 19.9) {
        yaw = 1.798 + 0.305 * ease((t - 14.47) / 4.931)
        pitch = 0.014 + 0.077 * ease((t - 15.201) / 4.427)
      } else if (t < 24.4) {
        yaw = 0
        pitch = 0.157 + 0.065 * Math.sin((t - 19.9) * 1.23)
      } else if (t < 27.8) {
        yaw = -0.064 - 0.353 * ease((t - 24.4) / 3.43)
        pitch = 0.112
      } else {
        yaw = 0.118 - 0.225 * ease((t - 27.8) / 4.491)
        pitch = -0.192 + 0.331 * ease((t - 27.8) / 4.42)
      }
      const st = JSON.parse(render_game_to_text())
      return [(st.yaw - yaw) / 0.0041, (st.pitch - pitch) / 0.0041]
    }
  })
  await page.mouse.move(730, 455)
  await page.mouse.down()
  let px = 730,
    py = 455
  ff = run([
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    '-vcodec',
    'mjpeg',
    '-i',
    'pipe:0',
    '-an',
    '-c:v',
    'libx264',
    '-threads',
    '5',
    '-preset',
    'veryfast',
    '-crf',
    '19',
    '-pix_fmt',
    'yuv420p',
    '-vf',
    'scale=in_range=full:out_range=limited:out_color_matrix=bt709,fade=out:st=31.47:d=0.52',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-colorspace',
    'bt709',
    out + '/picture.mp4',
  ])
  for (let i = 0; i < seconds * fps; i++) {
    const [dx, dy] = await page.evaluate((i) => window.direct(i), i)
    px += dx
    py += dy
    await page.mouse.move(px, py)
    const state = await page.evaluate(() => {
      advanceTime(1000 / 30)
      return JSON.parse(render_game_to_text())
    })
    const pic = await page.screenshot({ type: 'jpeg', quality: 94 })
    if (!ff.stdin.write(pic)) await once(ff.stdin, 'drain')
    if (i % 45 === 0 || [231, 260, 450, 837, 946].includes(i)) {
      console.log(i, state.player, state.yaw, state.pitch, state.mode, state.near)
      writeFileSync(out + '/s' + i + '.jpg', pic)
    }
  }
  ff.stdin.end()
  const audio = await page.evaluate(async () => {
    const data = (await window.music.startRendering()).getChannelData(0)
    const bytes = new Uint8Array(data.buffer)
    let result = ''
    for (let i = 0; i < bytes.length; i += 32768)
      result += String.fromCharCode(...bytes.subarray(i, i + 32768))
    return btoa(result)
  })
  writeFileSync(out + '/sound.f32', Buffer.from(audio, 'base64'))
  await ff.done
  const mux = run([
    '-i',
    out + '/picture.mp4',
    '-f',
    'f32le',
    '-ar',
    '48000',
    '-ac',
    '1',
    '-i',
    out + '/sound.f32',
    '-af',
    'volume=3.35,afade=t=out:st=30:d=2',
    '-c:v',
    'copy',
    '-c:a',
    'aac',
    '-b:a',
    '144k',
    '-movflags',
    '+faststart',
    'Sakuragawa.mp4',
  ])
  await mux.done
} finally {
  if (ff && !ff.stdin.writableEnded) ff.stdin.end()
  await browser.close()
}
