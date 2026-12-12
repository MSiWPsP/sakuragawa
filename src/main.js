import { townLife } from './life.js'
import * as T from 'three'
import { scene, flush, clamp, sin, effects, lampLocations } from './kit.js'
import { atmosphere, sun, reflect } from './sky.js'
import { plantCrowns } from './sakura.js'
import { street } from './street.js'
import { lightingPipeline, bakeLamplight } from './light.js'
import { petals, scatter, gulls, trees } from './nature.js'
import { places } from './places.js'
import { lots } from './houses.js'
import { store } from './store.js'
import { railway, train, cabin, railX } from './rail.js'
import { walk, describe } from './walk.js'
import { audio } from './sound.js'
import { controls } from './ui.js'

function start() {
  const screen = document.getElementById('view')
  const renderer = new T.WebGLRenderer({
    canvas: screen,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  const camera = new T.PerspectiveCamera(62, 1, 0.045, 370)
  camera.rotation.order = 'YXZ'
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  street()
  store()
  flush()
  lots()
  flush()
  places()
  flush()
  railway()
  const crowns = plantCrowns()
  scatter()
  flush()
  const tram = train(),
    interior = cabin()
  for (let car of [tram, interior]) car.traverse((mesh) => (mesh.castShadow = false))
  const flakes = petals(),
    flock = gulls()
  const life = townLife()
  const lighting = lightingPipeline(renderer, camera, crowns),
    lamplight = bakeLamplight(lampLocations, trees, railX, crowns)
  renderer.info.autoReset = false
  let frameNumber = 0
  const game = walk(screen, life),
    s = game.s,
    ui = controls(game)
  const gl = renderer.getContext(),
    dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const software = dbg && /swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
  const mobile = matchMedia('(pointer: coarse)').matches
  s.low = mobile || !!software
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        Math.sqrt((s.low ? 1000000 : 3400000) / (innerWidth * innerHeight)),
        s.low ? 1.18 : 1.75,
      ),
    )
    renderer.setSize(innerWidth, innerHeight, false)
    lighting.resize(s.low)
    const size = Math.min(renderer.capabilities.maxTextureSize, s.low ? 2048 : 4096)
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.mapSize.set(size, size)
      sun.shadow.map?.dispose()
      sun.shadow.map = null
      renderer.shadowMap.needsUpdate = true
    }
  }
  window.addEventListener('resize', resize)
  resize()
  function draw() {
    const bob = s.quietMotion || s.photo ? 0 : sin(s.bob) * 0.019 * clamp(s.speed * 0.36, 0, 1.25)
    camera.position.set(s.x, s.eye + bob, s.z)
    camera.rotation.set(s.pitch, s.yaw, 0, 'YXZ')
    const normalFov = 62 + clamp((0.98 - camera.aspect) * 24, 0, 14)
    if (camera.fov !== (s.photo ? s.fov : normalFov)) {
      camera.fov = s.photo ? s.fov : normalFov
      camera.updateProjectionMatrix()
    }
    tram.position.z = interior.position.z = s.rail.z
    tram.visible = s.mode !== 'ride'
    interior.visible = !tram.visible
    renderer.info.reset()
    s.frame = ++frameNumber
    atmosphere(s.t, camera, s.clock, renderer)
    life.draw(s)
    s.catState = null
    for (let update of effects) update(s)
    flakes(s, camera.position)
    flock(s.t)
    lamplight(s, renderer)
    crowns.prepare(renderer, s)
    reflect(renderer, camera, s)
    lighting.render(s)
    ui()
  }
  function advance(dt) {
    const n = Math.ceil(dt * 60)
    for (let i = 0; i < n; i++) game.tick(dt / n)
    audio.tick(s)
    draw()
  }
  game.setSave(() => {
    draw()
    const a = document.createElement('a')
    a.href = screen.toDataURL('image/png')
    a.download = '樱川町-' + new Date().toISOString().replace(/[:.]/g, '-') + '.png'
    a.click()
    audio.cue('snap')
    document.getElementById('flash').animate([{ opacity: 0.93 }, { opacity: 0 }], { duration: 360 })
    game.note('照片已生成', 1.82)
  })
  window.render_game_to_text = () => describe(s, renderer)
  // Explicit stepping pauses wall-clock simulation for repeatable screenshot tests.
  let last = performance.now(),
    manual = false
  window.advanceTime = (ms) => {
    manual = true
    advance(Math.max(0, Math.min(ms, 180000)) * 0.001)
  }
  window.resumeTime = () => {
    manual = false
    last = performance.now()
  }
  function frame(now) {
    requestAnimationFrame(frame)
    if (manual || document.hidden) return
    if (now - last < (software ? 98 : s.low ? 20 : 10)) return
    const dt = Math.min((now - last) / 1000, software ? 0.27 : 0.1)
    last = now
    if (s.panel) {
      ui()
      return
    }
    advance(dt)
  }
  draw()
  const splash = document.getElementById('loading')
  requestAnimationFrame(() => {
    splash.style.opacity = '0'
    splash.style.pointerEvents = 'none'
    setTimeout(() => splash.remove(), 640)
    last = performance.now()
    requestAnimationFrame(frame)
  })
}
try {
  start()
} catch (e) {
  console.error(e)
  document.getElementById('status').textContent =
    '街景加载失败，请使用支持 WebGL 2 的浏览器并开启硬件加速。'
}
