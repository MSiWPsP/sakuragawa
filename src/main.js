import { landscapes } from './travelscape.js'
import { multiplayer } from './multiplayer.js'
import { mobileResolution, pixelRatio } from './display.js'
import { firstPerson } from './player.js'
import { rainfall } from './rain.js'
import { updateShelter } from './shelter.js'
import { townLife } from './life.js'
import * as T from 'three'
import { scene, flush, clamp, sin, cos, effects, lampLocations, mobile } from './kit.js'
import { atmosphere, sun, reflect } from './sky.js'
import { plantCrowns } from './sakura.js'
import { street } from './street.js'
import { lightingPipeline, bakeLamplight } from './light.js'
import { gulls } from './gulls.js'
import { petals, scatter, trees } from './nature.js'
import { places } from './places.js'
import { lots } from './houses.js'
import { store } from './store.js'
import { railway, train, cabin, railX } from './rail.js'
import { walk, describe } from './walk.js'
import { audio } from './sound.js'
import { controls } from './ui.js'
import { exposeCard } from './postcards.js'
import { sightsOutside, localZ } from './express.js'
import { savePocket } from './journey.js'

function start() {
  const screen = document.getElementById('view')
  const resolution = mobileResolution()
  const renderer = new T.WebGLRenderer({
    canvas: screen,
    antialias: true,
    // The shutter redraws synchronously before reading the canvas.
    preserveDrawingBuffer: !mobile,
    powerPreference: 'high-performance',
  })
  const camera = new T.PerspectiveCamera(62, 1, 0.045, 370)
  camera.rotation.order = 'YXZ'
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const town = new T.Group(),
    first = scene.children.length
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
  town.add(...scene.children.slice(first))
  scene.add(town)
  const tram = train(),
    interior = cabin()
  for (let car of [tram, interior]) car.traverse((mesh) => (mesh.castShadow = false))
  const folk = scene.children.length
  const flakes = petals()
  const life = townLife()
  town.add(...scene.children.slice(folk))
  const flock = gulls()
  const rain = rainfall(camera),
    player = firstPerson()
  const lighting = lightingPipeline(renderer, camera, crowns),
    lamplight = bakeLamplight(lampLocations, trees, railX, crowns, rain)
  const landscape = landscapes(town)
  renderer.info.autoReset = false
  let frameNumber = 0
  const game = walk(screen, life),
    s = game.s,
    ui = controls(game),
    syncFriends = multiplayer(game)
  const gl = renderer.getContext(),
    dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const software = dbg && /swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
  s.low = mobile || !!software
  let redraw = false,
    bufferLow
  function resizeBuffer() {
    const ratio = pixelRatio(innerWidth, innerHeight, devicePixelRatio, mobile, s.low, resolution.scale)
    const changed =
      renderer.getPixelRatio() !== ratio ||
      screen.width !== Math.floor(innerWidth * ratio) ||
      screen.height !== Math.floor(innerHeight * ratio)
    if (changed) {
      renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio)
      redraw = true
    }
    if (changed || bufferLow !== s.low) {
      lighting.resize(s.low)
      bufferLow = s.low
      redraw = true
    }
  }
  function resize() {
    resolution.reset()
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    resizeBuffer()
    const size = Math.min(renderer.capabilities.maxTextureSize, s.low ? 2048 : mobile ? 3072 : 4096)
    if (sun.shadow.mapSize.x !== size) {
      sun.shadow.mapSize.set(size, size)
      sun.shadow.map?.dispose()
      sun.shadow.map = null
      renderer.shadowMap.needsUpdate = true
    }
  }
  let pendingResize = 0
  window.addEventListener('resize', (event) => {
    // The in-game quality menu requests a synchronous target refresh.
    if (!event.isTrusted) return resize()
    if (pendingResize) return
    pendingResize = requestAnimationFrame(() => {
      pendingResize = 0
      resize()
    })
  })
  resize()
  function draw() {
    redraw = false
    const bob = s.quietMotion || s.photo ? 0 : sin(s.bob) * 0.019 * clamp(s.speed * 0.36, 0, 1.25)
    camera.position.set(s.x, s.eye + bob, s.z)
    camera.position.x -= sin(s.yaw) * s.lean
    camera.position.z -= cos(s.yaw) * s.lean
    camera.rotation.set(s.pitch, s.yaw, 0, 'YXZ')
    if (s.mode === 'ride' && s.rail.travel && !s.quietMotion && !s.photo) {
      const sway = sin((Math.PI * s.rail.timer) / s.rail.duration)
      camera.rotation.z = 0.005 * sway * sin(s.t * 3.41)
      camera.position.y += 0.006 * sway * sin(s.t * 8.3)
    }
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
    updateShelter(s)
    atmosphere(s, camera, renderer)
    landscape(s, renderer, camera)
    if (town.visible) life.draw(s)
    syncFriends()
    s.catState = null
    for (let update of effects) update(s)
    player(s, camera)
    flakes(s, camera.position)
    flock(s)
    lamplight(s, renderer)
    if (town.visible) crowns.prepare(renderer, s)
    rain.update(renderer, s)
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
    s.capturing = true
    try {
      draw()
    } finally {
      s.capturing = false
    }
    let recorded = false
    if (
      s.photo &&
      s.mode === 'walk' &&
      !s.express &&
      [3, 4].includes(s.region) &&
      ['blank', 'exposed'].includes(s.pocket.postcard?.phase)
    ) {
      const z = localZ(s)
      const spot = sightsOutside[s.region].findIndex(([x, at]) => Math.hypot(s.x - x, z - at) < 4.1)
      if (spot >= 0) {
        const thumb = document.createElement('canvas')
        const scale = Math.min(384 / screen.width, 256 / screen.height, 1)
        thumb.width = Math.floor(screen.width * scale)
        thumb.height = Math.floor(screen.height * scale)
        thumb.getContext('2d')?.drawImage(screen, 0, 0, thumb.width, thumb.height)
        recorded = exposeCard(s.pocket, {
          line: s.region,
          spot,
          minute: Math.floor(s.minute),
          weather: Math.max(0, ['sun', 'rain', 'storm', 'clearing'].indexOf(s.skyMode)),
          image: thumb.toDataURL('image/jpeg', 0.73),
        })
        if (recorded) savePocket(s)
      }
    }
    const a = document.createElement('a')
    a.href = screen.toDataURL('image/png')
    a.download = '樱川町-' + new Date().toISOString().replace(/[:.]/g, '-') + '.png'
    a.click()
    audio.cue('snap')
    document.getElementById('flash').animate([{ opacity: 0.93 }, { opacity: 0 }], { duration: 360 })
    game.note(
      recorded
        ? '拍到了 · 回站前邮局暗房冲印'
        : ['blank', 'exposed'].includes(s.pocket.postcard?.phase) && s.region && !s.express
          ? '照片已生成 · 走到标记取景点拍照，可印成明信片'
          : '照片已生成',
      recorded ? 3.2 : 2.15,
    )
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
    resolution.reset()
    last = performance.now()
  }
  document.addEventListener('visibilitychange', () => {
    last = performance.now()
    resolution.reset()
  })
  function frame(now) {
    requestAnimationFrame(frame)
    if (manual || document.hidden) return
    // A 20 ms cutoff skips every other refresh on a 60 Hz display.
    const elapsed = now - last
    if (elapsed < (software ? 98 : !mobile && s.low ? 20 : 10)) return
    const dt = Math.min(elapsed / 1000, software ? 0.27 : 0.1)
    last = now
    if (s.panel && s.panel !== 'climate') {
      resolution.reset()
      if (redraw) draw()
      else ui()
      return
    }
    if (mobile && !software && resolution.sample(elapsed)) resizeBuffer()
    advance(dt)
  }
  audio.start()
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
