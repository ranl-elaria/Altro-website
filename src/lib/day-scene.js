// The miniature business on the homepage. Scroll moves the clock from morning to night.
// Loaded lazily by DayScene.jsx, so three.js stays out of the main bundle.
import {
  CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight, MathUtils,
  Mesh, MeshStandardMaterial, OrthographicCamera, PCFSoftShadowMap, PointLight, Scene, SphereGeometry, TubeGeometry,
  Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const { lerp, clamp } = MathUtils
const clamp01 = (x) => clamp(x, 0, 1)
const ease = (t) => t * t * (3 - 2 * t)
const color = (hex) => new Color(hex)

// One entry per [data-stop] section, in page order.
// hour: clock · sun*: light · glow: windows and lamps · belt: how much of the track exists
// mess: people carrying papers · gone: people left · zoom/fx: camera
const STOPS = [
  { hour: 7.67, sky: color('#f2dcc8'), sun: color('#ffd9b0'), sunI: 2.5, hemi: 1.7, angle: -0.9, height: 0.65, glow: 0.15, belt: 0, mess: 0.35, gone: 0, zoom: 29, fx: 0 },
  { hour: 9.25, sky: color('#f3e6cf'), sun: color('#fff0d8'), sunI: 2.7, hemi: 1.7, angle: -0.5, height: 0.9, glow: 0, belt: 0, mess: 1, gone: 0, zoom: 22, fx: -2 },
  { hour: 12.5, sky: color('#cfe3e0'), sun: color('#ffffff'), sunI: 2.8, hemi: 1.8, angle: 0.1, height: 1.15, glow: 0, belt: 1, mess: 0, gone: 0, zoom: 21, fx: 1 },
  { hour: 18.5, sky: color('#eeb08c'), sun: color('#ff9f68'), sunI: 2.5, hemi: 1.25, angle: 1.1, height: 0.5, glow: 0.8, belt: 1, mess: 0, gone: 1, zoom: 26, fx: 0 },
  { hour: 26.1, sky: color('#13242f'), sun: color('#7fa6d8'), sunI: 0.8, hemi: 0.42, angle: 0.5, height: 0.9, glow: 1.7, belt: 1, mess: 0, gone: 1, zoom: 23, fx: 2 },
  { hour: 31.67, sky: color('#f2dcc8'), sun: color('#ffd9b0'), sunI: 2.5, hemi: 1.7, angle: -0.9, height: 0.65, glow: 0.1, belt: 1, mess: 0, gone: 0, zoom: 29, fx: 0 },
]

/** Values between two stops, resting a little around each one so the text can be read in a settled scene. */
function blend(position) {
  const i = Math.min(STOPS.length - 2, Math.floor(position))
  const t = ease(clamp01((position - i - 0.16) / 0.68))
  const from = STOPS[i]
  const to = STOPS[i + 1]
  const out = {}
  for (const key in from) out[key] = from[key].isColor ? from[key].clone().lerp(to[key], t) : lerp(from[key], to[key], t)
  return out
}

function buildWorld(scene) {
  const material = (hex, options) => new MeshStandardMaterial({ color: hex, roughness: 0.75, ...options })
  const M = {
    ground: material(0xf6ead9), pave: material(0xe6d5bf), wall: material(0xfffaf2), teal: material(0x3c6e71),
    navy: material(0x284b63), dark: material(0x2c3638), coral: material(0xe2704a), wood: material(0xc99a68),
    paper: material(0xffffff), leaf: material(0x5d8f7b),
    belt: material(0x3c6e71, { emissive: 0x7fe0d8, emissiveIntensity: 0 }),
    window: material(0x9fc0c6, { roughness: 0.3, emissive: 0xffc873, emissiveIntensity: 0 }),
    bulb: material(0xfff2d8, { emissive: 0xffc873, emissiveIntensity: 0 }),
  }
  const skin = [0xe8b796, 0xb98056, 0xf0c9a8].map((hex) => material(hex))
  const world = new Group()
  scene.add(world)

  const add = (geometry, mat, x, y, z, parent = world) => {
    const mesh = new Mesh(geometry, mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  // y is the bottom of the box
  const box = (w, h, d, mat, x, y, z, parent = world, radius = 0.12) =>
    add(new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2.1, h / 2.1, d / 2.1)), mat, x, y + h / 2, z, parent)

  box(25, 1.2, 17, M.ground, 0, -1.2, 0, world, 0.6)
  box(23.4, 0.08, 4.2, M.pave, 0, 0, 1.7, world, 0.04)

  // Shop
  box(5.4, 3.8, 4.2, M.wall, -7.6, 0, -3.6)
  box(5.8, 0.35, 4.6, M.teal, -7.6, 3.8, -3.6)
  for (let i = 0; i < 8; i++) box(0.7, 0.12, 1.5, i % 2 ? M.paper : M.coral, -10.05 + i * 0.7, 2.75, -0.95, world, 0.05).rotation.x = 0.38
  box(2.7, 1.7, 0.15, M.window, -8.5, 0.6, -1.5, world, 0.05)
  box(1.2, 2.3, 0.15, M.navy, -5.9, 0, -1.5, world, 0.05)

  // Office, with the altro mark on the roof
  box(6.4, 6.4, 4.6, M.wall, 0, 0, -4)
  box(6.8, 0.35, 5, M.navy, 0, 6.4, -4)
  for (const y of [4.1, 2.15]) {
    for (const x of [-2, 0, 2]) box(1.35, 1.5, 0.15, M.window, x, y, -1.72, world, 0.05)
    for (const z of [-5, -3]) box(0.15, 1.5, 1.3, M.window, 3.2, y, z, world, 0.05)
  }
  box(1.5, 1.9, 0.2, M.teal, 0, 0, -1.72, world, 0.05)
  add(new SphereGeometry(0.62, 32, 24), M.teal, -1.1, 8.2, -4)
  add(new CapsuleGeometry(0.55, 1.9, 8, 24), M.teal, 0.75, 8.05, -4).rotation.z = -Math.PI / 6

  // Warehouse
  box(6, 4, 5, M.wall, 8, 0, -3.8)
  box(6.4, 0.35, 5.4, M.coral, 8, 4, -3.8)
  box(3.4, 3, 0.12, M.dark, 8, 0, -1.28, world, 0.04)
  for (const [x, y, w] of [[7.1, 0, 0.9], [8.1, 0, 0.9], [9.05, 0, 0.8], [7.6, 0.9, 0.8], [8.6, 0.9, 0.8]]) box(w, 0.85, 0.8, M.wood, x, y, -0.95, world, 0.06)

  // Van
  const van = new Group()
  world.add(van)
  box(2.7, 1.9, 1.7, M.wall, -0.3, 0.35, 0, van, 0.18)
  box(1.1, 1.25, 1.65, M.teal, 1.55, 0.35, 0, van, 0.2)
  box(0.1, 0.6, 1.3, M.window, 2.08, 0.9, 0, van, 0.03)
  for (const x of [-1.1, 1.4]) for (const z of [-0.8, 0.8]) add(new CylinderGeometry(0.38, 0.38, 0.25, 24), M.dark, x, 0.38, z, van).rotation.x = Math.PI / 2

  // Trees, street lamps and a bench
  for (const [x, z, s] of [[-11.2, 3.9, 1], [-3.8, -5, 1.1], [4.2, -5.4, 0.9], [-11.4, -6.4, 0.8], [-4.6, 6.4, 1.1], [2.4, 6.7, 0.85], [11.3, 6.6, 0.9]]) {
    add(new CapsuleGeometry(0.13 * s, 1.1 * s, 6, 12), M.wood, x, 0.7 * s, z)
    add(new SphereGeometry(0.85 * s, 28, 20), M.leaf, x, 1.9 * s, z)
  }
  const lamps = [-9.8, -3.4, 3.8].map((x) => {
    add(new CapsuleGeometry(0.07, 2.6, 4, 10), M.dark, x, 1.4, 4.5)
    add(new SphereGeometry(0.27, 20, 16), M.bulb, x, 2.95, 4.5)
    const light = new PointLight(0xffc27a, 0, 9, 1.7)
    light.position.set(x, 2.7, 4.5)
    world.add(light)
    return light
  })
  box(2.2, 0.12, 0.6, M.wood, -2.6, 0.55, 4.5, world, 0.05)
  for (const x of [-3.4, -1.8]) box(0.15, 0.55, 0.5, M.dark, x, 0, 4.5, world, 0.03)

  // The track: shop, office, warehouse, van
  const path = new CatmullRomCurve3(
    [[-5.9, -1.2], [-5.7, 1], [-3.6, 2.1], [-1, 1.2], [0, -0.6], [1.2, 1.2], [3.6, 2.2], [6, 1.7], [7.9, 0.6], [9.4, 1.7], [8.2, 3.9], [5.3, 5.1]]
      .map(([x, z]) => new Vector3(x, 0.2, z)), false, 'catmullrom', 0.6)
  const belt = add(new TubeGeometry(path, 260, 0.17, 10), M.belt, 0, 0, 0)
  const parcels = Array.from({ length: 7 }, (_, i) => {
    const g = new Group()
    box(0.72, 0.6, 0.72, i % 3 ? M.wood : M.coral, 0, 0, 0, g, 0.07)
    box(0.74, 0.03, 0.16, M.paper, 0, 0.59, 0, g, 0.01)
    world.add(g)
    return g
  })

  // People, made of the logo's dot and bar. from/to are indexes into DOORS.
  const people = [
    { from: 0, to: 1, mat: M.coral, rest: [-3.2, 4.6] }, { from: 1, to: 0, mat: M.navy, rest: [-2, 5.1] },
    { from: 1, to: 2, mat: M.teal, rest: [-1.7, 3.9] }, { from: 2, to: 1, mat: M.dark, rest: [5.6, -0.2] },
    { from: 0, to: 2, mat: M.navy, rest: [-8, 0.2] }, { from: 2, to: 0, mat: M.coral, rest: [1.3, -0.6] },
  ].map((p, i) => {
    const group = new Group()
    add(new CapsuleGeometry(0.27, 0.62, 8, 20), p.mat, 0, 0.6, 0, group)
    add(new SphereGeometry(0.26, 24, 18), skin[i % 3], 0.03, 1.38, 0, group)
    const paper = box(0.55, 0.05, 0.42, M.paper, 0, 0.95, 0.35, group, 0.02)
    world.add(group)
    return { ...p, group, paper }
  })
  return { M, van, lamps, path, belt, parcels, people }
}

const DOORS = [[-5.9, -0.6], [0, -0.7], [7, 0.1]]

/**
 * @param {object} o
 * @param {HTMLCanvasElement} o.canvas
 * @param {HTMLElement[]} o.stops    the story sections, in the order of STOPS
 * @param {HTMLElement[]} o.texts    texts that fade before they reach the scene on a phone
 * @param {HTMLElement} o.clock
 * @param {HTMLElement} o.page       gets the --sky variable
 * @param {boolean} o.rtl            text on the right, scene on the left
 * @param {boolean} o.still          prefers-reduced-motion: one settled scene per section, nothing loops
 * @param {() => void} o.onReady     after the first drawn frame
 * @returns {() => void} cleanup
 */
export function mountDayScene({ canvas, stops, texts, clock, page, rtl, still, onReady }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
  const hemi = new HemisphereLight(0xffffff, 0xb9a58e, 1.6)
  const sun = new DirectionalLight(0xffffff, 2.4)
  const phone = window.innerWidth < 820
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 90 })
  scene.add(hemi, sun)
  const { M, van, lamps, path, belt, parcels, people } = buildWorld(scene)

  let W = 0
  let H = 0
  let mobile = false
  let marks = []
  function measure() {
    const w = document.documentElement.clientWidth
    const h = window.innerHeight
    // A phone's address bar changes the height while scrolling. Ignore it, or the scene jumps.
    if (w !== W || Math.abs(h - H) > 140 || w >= 820) {
      W = w
      H = h
      mobile = W < 820
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75))
      renderer.setSize(W, H, false)
    }
    const max = document.documentElement.scrollHeight - H
    marks = stops.map((el) => {
      const r = el.getBoundingClientRect()
      return clamp(r.top + window.scrollY + (mobile ? r.height - H : (r.height - H) / 2), 0, Math.max(0, max))
    })
  }

  let current = window.scrollY
  function position() {
    current += (window.scrollY - current) * (still ? 1 : 0.1)
    if (Math.abs(window.scrollY - current) < 0.2) current = window.scrollY
    let i = 0
    while (i < marks.length - 2 && current > marks[i + 1]) i++
    const f = i + clamp01((current - marks[i]) / Math.max(1, marks[i + 1] - marks[i]))
    return still ? Math.round(f) : f
  }

  const point = new Vector3()
  function draw(f, time) {
    const k = blend(f)
    const sky = `#${k.sky.getHexString()}`
    renderer.setClearColor(k.sky)
    page.style.setProperty('--sky', sky)
    page.classList.toggle('day--night', f > 3.55 && f < 4.6)

    const minutes = (Math.round(k.hour * 12) * 5) % 1440
    const label = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
    if (clock.textContent !== label) clock.textContent = label

    sun.color.copy(k.sun)
    sun.intensity = k.sunI
    sun.position.set(Math.sin(k.angle) * 30, k.height * 30, Math.cos(k.angle) * 22)
    hemi.intensity = k.hemi
    M.window.emissiveIntensity = k.glow
    M.bulb.emissiveIntensity = k.glow * 1.6
    M.belt.emissiveIntensity = k.glow * 0.35
    lamps.forEach((l) => { l.intensity = k.glow * 16 })

    belt.geometry.setDrawRange(0, Math.floor((belt.geometry.index.count * k.belt) / 60) * 60)
    parcels.forEach((g, i) => {
      const u = (i / parcels.length + time * 0.035) % 1
      const size = u < k.belt - 0.02 ? Math.min(1, u * 14, (1 - u) * 14) : 0
      g.visible = size > 0.02
      if (!g.visible) return
      path.getPointAt(u, point)
      g.position.set(point.x, point.y + 0.14, point.z)
      g.scale.setScalar(size)
      path.getTangentAt(u, point)
      g.rotation.y = Math.atan2(-point.z, point.x)
    })

    people.forEach(({ group, paper, from, to, rest }, i) => {
      const lap = (time * 0.13 + i * 0.37) % 2
      const t = lap < 1 ? lap : 2 - lap
      const [ax, az] = DOORS[from]
      const [bx, bz] = DOORS[to]
      const leave = clamp01(k.gone * 1.5 - i * 0.09)
      const x = lerp(lerp(rest[0], lerp(ax, bx, t), k.mess), -12.6 + i * 0.6, leave)
      const z = lerp(lerp(rest[1], lerp(az, bz, t) + Math.sin(t * Math.PI) * (1.6 + i * 0.55), k.mess), 7.6, leave)
      const walking = !still && (k.mess > 0.2 || (leave > 0 && leave < 1))
      group.position.set(x, walking ? Math.abs(Math.sin(time * 9 + i)) * 0.14 : 0, z)
      group.rotation.z = walking ? Math.sin(time * 9 + i) * 0.09 : 0
      group.rotation.y = k.mess > 0.5 ? (lap < 1 ? 1 : -1) * (bx > ax ? 1.2 : -1.2) : i
      paper.visible = k.mess > 0.3
      const size = 1.25 * clamp01((1 - leave) * 6)
      group.visible = size > 0.02
      if (group.visible) group.scale.setScalar(size)
    })

    // The van drives off the edge, then the next one is waiting.
    const trip = (time * 0.05) % 1
    const out = k.belt > 0.9 && !still ? ease(clamp01((trip - 0.72) / 0.2)) : 0
    van.position.set(5 + out * 5, 0, 6.1)
    van.scale.setScalar(Math.max(0.01, out > 0 ? 1 - ease(clamp01((trip - 0.89) / 0.03)) : ease(clamp01(trip / 0.03)) || 1))

    // The scene sits beside the text on wide screens and above it on phones.
    // home.css places the poster with the same numbers; change both together.
    const aspect = W / H
    const zoom = mobile ? (lerp(k.zoom, 30, 0.6) * 0.74) / Math.min(aspect, 0.43) : (lerp(k.zoom, 30, 0.35) * 1.08) / Math.min(1, aspect / 1.5)
    const half = (zoom * aspect) / 2
    const ox = mobile ? 0 : half * (rtl ? 0.54 : -0.5)
    const oy = mobile ? -zoom * 0.19 : -zoom * 0.05
    Object.assign(camera, { left: -half + ox, right: half + ox, top: zoom / 2 + oy, bottom: -zoom / 2 + oy })
    camera.updateProjectionMatrix()
    const yaw = 0.62 + Math.sin(f * 0.9) * 0.12
    camera.position.set(k.fx + Math.sin(yaw) * 60, 46, Math.cos(yaw) * 60)
    camera.lookAt(k.fx, 1.4, 0)
    renderer.render(scene, camera)
  }

  const covered = () => {
    const after = stops[stops.length - 2].getBoundingClientRect().bottom
    const before = stops[stops.length - 1].getBoundingClientRect().top
    const footer = !mobile && page.getBoundingClientRect().bottom < H + 40
    return { all: after < 0 && before > H, clock: footer || (after < H * 0.95 && before > H * 0.6) }
  }

  let raf = 0
  let time = 3.3
  let last = 0
  let drawn = ''
  let ready = false
  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    if (!still) time += dt
    const f = position()
    const hidden = covered()
    clock.style.opacity = hidden.clock ? 0 : 1
    // On phones the text fades before it climbs over the island, but never while it is at rest.
    if (mobile) texts.forEach((el) => {
      const top = el.getBoundingClientRect().top
      const from = Math.min(H * 0.56, top + window.scrollY)
      el.style.opacity = clamp01((top - from) / (H * 0.08) + 1)
    })
    if (hidden.all) return
    // With reduced motion the picture changes only when the section or the size does.
    const state = still ? `${f}|${W}|${H}` : ''
    if (still && state === drawn) return
    drawn = state
    draw(f, time)
    if (!ready) {
      ready = true
      onReady()
    }
  }

  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(document.body)
  window.addEventListener('resize', measure)
  raf = requestAnimationFrame(frame)

  return () => {
    cancelAnimationFrame(raf)
    observer.disconnect()
    window.removeEventListener('resize', measure)
    texts.forEach((el) => { el.style.opacity = '' })
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    sun.shadow.map?.dispose()
    renderer.dispose()
  }
}
