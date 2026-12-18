import * as T from 'three'
import { gsap } from 'gsap'
import { build, sites } from './city.js'
import { sky, grain } from './print.js'
const $ = (s) => document.querySelector(s)
const sceneEl = $('#scene'),
  visit = $('#visit'),
  pause = $('#pause'),
  hint = $('#hint'),
  menu = $('dialog')
const products = [...menu.querySelectorAll('a')].map((a) => ({
  name: a.querySelector('b').textContent,
  tag: a.querySelector('span').textContent,
  url: a.href,
}))
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
let paused = reduced.matches,
  selected = history.state?.stop || 0,
  hover = -1,
  entering = -1,
  dirty = true
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(30, 1, 0.1, 900)
const ray = new T.Raycaster(),
  pose = { x: 0, y: 0, z: 0, size: 0, yaw: 0, pitch: 0, fov: 0 }
const renderer = (() => {
  try {
    return new T.WebGLRenderer({ antialias: true, alpha: false })
  } catch {
    return null
  }
})()
const city = renderer && build(scene, products, () => (dirty = true))
if (renderer) sceneEl.append(renderer.domElement)
document.body.style.setProperty('--grain', 'url(' + grain() + ')')
let W,
  H,
  mobile,
  clock = 0,
  old = 0
function size() {
  W = sceneEl.clientWidth
  H = Math.max(1, sceneEl.clientHeight)
  mobile = W < 821 && H > W
  if (!renderer) return
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 1.75, Math.sqrt(3000000 / W / H)),
  )
  renderer.setSize(W, H, false)
  scene.background?.dispose()
  scene.background = new T.CanvasTexture(
    sky(Math.round(W * 1.4), Math.round(H * 1.4), mobile),
  )
  scene.background.colorSpace = T.SRGBColorSpace
}
const fold = { value: 0 }
let goal = 0
const orbit = { x: 0, z: 0, angle: 0, zoom: 1 }
const compass = $('#compass')
const clamp = T.MathUtils.clamp
function home() {
  Object.assign(orbit, { x: 0, z: 0, angle: 0, zoom: 1 })
  goal = fold.value = 0
  jump(0)
}
compass.onclick = home
$('#back').onclick = () => jump(0)

function view(stop) {
  const aspect = W / H
  if (!stop) {
    const t = fold.value
    const mix = (a, b) => a + (b - a) * t
    return {
      x: orbit.x,
      y: mix(5.25, 2.6),
      z: orbit.z,
      size:
        orbit.zoom *
        mix(Math.max(19.6, 21 / aspect), Math.max(28, 25 / aspect)),
      yaw: orbit.angle + 0.66 * t * t,
      pitch: 1.01 * t,
      fov: 0.2 + 29 * t,
    }
  }
  const [x, z, h, base] = sites[stop - 1]
  const size = Math.max(h + 5.7, 8.2 / aspect)
  return {
    x,
    y: base + h * 0.56,
    z,
    size,
    yaw: x > 0 ? -0.13 : 0.13,
    pitch: 0.18,
    fov: base ? (360 / Math.PI) * Math.atan(size / 16) : 34,
  }
}
function unfold(value, immediate = false) {
  if (entering >= 0 || !renderer) return
  if (selected) jump(0, true)
  gsap.killTweensOf(pose)
  gsap.killTweensOf(fold)
  goal = T.MathUtils.clamp(value, 0, 1)
  hover = -1
  const label = goal > 0.5 ? '合拢街景' : '展开路口'
  hint.children[0].textContent = '滚动或点击' + label
  hint.children[1].textContent = '滑动或轻触' + label
  const update = () => {
    Object.assign(pose, view(0))
    dirty = true
  }
  if (immediate || paused) {
    fold.value = goal
    update()
  } else
    gsap.to(fold, {
      value: goal,
      duration: Math.abs(fold.value - goal) > 0.4 ? 1.45 : 0.32,
      ease: 'power2.out',
      onUpdate: update,
    })
}
hint.onclick = () => unfold(goal > 0.5 ? 0 : 1)
function draw() {
  if (!renderer) return
  const { x, y, z, size, yaw, pitch, fov } = pose
  cam.aspect = W / H
  cam.fov = fov
  const d = size / (2 * Math.tan((fov * Math.PI) / 360))
  city.stream(x, z)
  compass.firstElementChild.style.transform = 'rotate(' + yaw + 'rad)'
  cam.near = Math.max(
    0.35,
    d - (selected ? (selected < 3 ? 8 : 5) : 10.65 + 32 * pitch),
  )
  cam.far = d + 90
  cam.updateProjectionMatrix()
  cam.position.set(
    x + d * Math.cos(pitch) * Math.sin(yaw),
    y + d * Math.sin(pitch),
    z + d * Math.cos(pitch) * Math.cos(yaw),
  )
  cam.lookAt(x, y, z)
  city.tick(clock, hover >= 0 ? hover : selected - 1, entering)
  renderer.render(scene, cam)
  dirty = false
}
function frame(now) {
  requestAnimationFrame(frame)
  if (!renderer || document.hidden) return
  const moving = !paused && !menu.open
  if (!dirty && (!moving || now - old < 32)) return
  if (moving) clock += Math.min(0.08, (now - old) / 1000)
  old = now
  draw()
}
function jump(n, instant = false) {
  if (entering >= 0) return
  gsap.killTweensOf(fold)

  selected = (n + products.length + 1) % (products.length + 1)
  hover = -1
  history.replaceState({ stop: selected }, '')
  const product = products[selected - 1]
  document.body.classList.toggle('focused', !!selected)
  hint.hidden = !!selected
  visit.hidden = !product
  if (product) {
    visit.href = product.url
    visit.textContent = '进入 ' + product.name + ' ↗'
  }
  document
    .querySelectorAll('nav button')
    .forEach((b, i) => b.setAttribute('aria-current', String(i === selected)))
  gsap.killTweensOf(pose)
  $('#back').hidden = !selected
  compass.hidden = !!selected || !renderer
  goal = fold.value
  if (!selected && renderer) {
    const label = goal > 0.5 ? '合拢街景' : '展开路口'
    hint.children[0].textContent = '滚动或点击' + label
    hint.children[1].textContent = '滑动或轻触' + label
  }
  const dest = view(selected)
  if (instant || paused || !renderer) {
    Object.assign(pose, dest)
    draw()
    return
  }
  pose.yaw += Math.round((dest.yaw - pose.yaw) / (2 * Math.PI)) * 2 * Math.PI
  gsap.to(pose, {
    ...dest,
    duration: 1.12,
    ease: 'power2.inOut',
    onUpdate() {
      dirty = true
    },
    modifiers: {
      pitch: function (v) {
        return Number(v) + 0.43 * Math.sin(Math.PI * this.ratio)
      },
    },
  })
}
function enter(i) {
  if (entering >= 0) return
  if (paused || !renderer) {
    location.assign(products[i].url)
    return
  }
  if (i !== selected - 1) jump(i + 1, true)
  entering = i
  const [x, z] = sites[i]
  gsap.to(pose, {
    x,
    y: sites[i][3] + 1.18,
    z,
    size: 1.9,
    yaw: 0,
    pitch: 0,
    fov: 42,
    duration: 0.78,
    ease: 'power2.in',
    onUpdate() {
      dirty = true
    },
    onComplete() {
      location.assign(products[i].url)
    },
  })
}
for (const [i, p] of [
  { name: '街口', tag: '街区全景' },
  ...products,
].entries()) {
  const b = document.createElement('button')
  b.textContent = p.name
  const s = document.createElement('small')
  s.textContent = p.tag
  b.append(s)
  b.onclick = () => jump(i)
  $('nav').append(b)
}
$('#home').onclick = home
$('#prev').onclick = () => jump(selected - 1)
$('#next').onclick = () => jump(selected + 1)
visit.onclick = (e) => {
  if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault()
    enter(selected - 1)
  }
}
function toggle(value) {
  paused = value
  pause.setAttribute('aria-label', value ? '播放街景动画' : '暂停街景动画')
  pause.querySelector('svg').innerHTML = value
    ? '<path d="M6 3L21 12L6 21Z" fill="currentColor"/>'
    : '<path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="4"/>'
  if (paused) jump(selected, true)
}
pause.hidden = !renderer
pause.onclick = () => toggle(!paused)
reduced.onchange = (e) => toggle(e.matches)
function pick(e) {
  if (!renderer) return -1
  const box = sceneEl.getBoundingClientRect()
  ray.setFromCamera(
    {
      x: ((e.clientX - box.left) / W) * 2 - 1,
      y: 1 - ((e.clientY - box.top) / H) * 2,
    },
    cam,
  )
  return (
    ray.intersectObjects(city.targets, false)[0]?.object.parent.userData.shop ??
    -1
  )
}
const points = new Map()
let drag,
  lastWheel = -1000
function sample() {
  const [a, b] = points.values()
  return {
    x: b ? (a.clientX + b.clientX) / 2 : a.clientX,
    y: b ? (a.clientY + b.clientY) / 2 : a.clientY,
    span: b
      ? Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
      : 0,
  }
}
sceneEl.oncontextmenu = (e) => e.preventDefault()
sceneEl.onpointerdown = (e) => {
  if (entering >= 0) return
  points.set(e.pointerId, e)
  sceneEl.setPointerCapture(e.pointerId)
  drag = {
    ...sample(),
    pan: e.shiftKey || e.button === 2 || points.size > 1,
    moved: points.size > 1,
    origin: { ...orbit },
    pitch: fold.value,
    yaw: pose.yaw,
    size: pose.size,
  }
}
sceneEl.onpointermove = (e) => {
  if (points.has(e.pointerId)) {
    points.set(e.pointerId, e)
    const p = sample(),
      dx = drag.x - p.x,
      dy = drag.y - p.y
    if (Math.hypot(dx, dy) > 4) drag.moved = true
    if (!drag.moved || selected) return
    if (drag.pan) {
      const c = Math.cos(drag.yaw),
        s = Math.sin(drag.yaw),
        k = drag.size / H
      orbit.x = drag.origin.x + k * (dx * c + dy * s)
      orbit.z = drag.origin.z + k * (dy * c - dx * s)
      if (p.span)
        orbit.zoom = clamp((drag.origin.zoom * drag.span) / p.span, 0.55, 1.75)
      unfold(Math.max(0.57, drag.pitch), true)
    } else {
      const t = clamp(drag.pitch + dy / (H * 0.56), 0, 1)
      orbit.angle = drag.origin.angle + (dx * 4) / W
      unfold(t, true)
    }
    return
  }
  if (e.pointerType === 'mouse') {
    hover = pick(e)
    dirty = true
    sceneEl.style.cursor = hover < 0 ? 'grab' : 'pointer'
  }
}
sceneEl.onpointerleave = () => {
  hover = -1
  dirty = true
}
sceneEl.onpointercancel = () => points.clear()
sceneEl.onpointerup = (e) => {
  if (!points.delete(e.pointerId)) return
  if (points.size) {
    points.clear()
    return
  }
  if (drag.moved) {
    if (selected) {
      const dx = drag.x - e.clientX
      if (Math.abs(dx) > 40) jump(selected + Math.sign(dx))
    } else if (!drag.pan) {
      const angle = orbit.angle + 0.66 * goal * goal,
        step = Math.PI / 2
      const delta = Math.round(angle / step) * step - angle
      if (Math.abs(delta) < 0.105) {
        orbit.angle += delta
        unfold(goal, true)
      }
    }
    return
  }
  if (drag.pan) return
  const i = pick(e)
  if (i >= 0) selected === i + 1 ? enter(i) : jump(i + 1)
}
sceneEl.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    if (!selected) {
      if (e.ctrlKey) {
        orbit.zoom = clamp(orbit.zoom * Math.exp(e.deltaY * 0.002), 0.55, 1.75)
        unfold(goal, true)
      } else
        unfold(
          goal +
            (e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1)) /
              650,
        )
    } else if (e.timeStamp - lastWheel > 650) {
      jump(selected + Math.sign(e.deltaY))
      lastWheel = e.timeStamp
    }
  },
  { passive: false },
)
window.onkeydown = (e) => {
  if (menu.open || e.metaKey || e.ctrlKey || e.altKey) return
  if (!selected && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault()
    unfold(e.key === 'ArrowDown' ? 1 : 0)
    return
  }
  if (e.key === 'Escape') selected ? jump(0) : home()
  if (e.key.startsWith('Arrow')) {
    e.preventDefault()
    jump(selected + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1))
  }
  if (
    e.key === 'Enter' &&
    selected &&
    [document.body, sceneEl].includes(e.target)
  )
    enter(selected - 1)
}
function reset() {
  entering = -1
  size()
  jump(history.state?.stop ?? 0, true)
}
window.onpageshow = (e) => {
  if (e.persisted) reset()
}
new ResizeObserver(() => {
  if (W !== sceneEl.clientWidth || H !== sceneEl.clientHeight) {
    size()
    jump(selected, true)
  }
}).observe(sceneEl)
function time() {
  $('time').textContent = new Date().toTimeString().slice(0, 5)
}
time()
setInterval(time, 10000)
reset()
toggle(paused)
requestAnimationFrame(frame)
if (!renderer) {
  hint.textContent = '打开产品目录访问各站'
  menu.showModal()
}
renderer?.domElement.addEventListener('webglcontextlost', () =>
  menu.showModal(),
)
