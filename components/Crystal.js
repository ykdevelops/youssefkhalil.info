import { useEffect, useRef } from 'react'
import { useMotionEnabled } from './Motion'
import styles from '../styles/Crystal.module.css'

// Shadow, midtone, lit face and highlight sampled from the intro illustration.
const palettes = [
  ['#130e57', '#2924a7', '#177ac4', '#28dcf2'],
  ['#431269', '#bc2185', '#ff6750', '#ffd47b'],
  ['#103b89', '#048bb9', '#13dbe8', '#93fffa'],
  ['#201059', '#641883', '#e53389', '#ff9861'],
]

function makeGem(shape, palette) {
  // Asymmetric tips on a triangular shard, a square diamond or a hexagonal gem.
  const [sides, crown, point, skew] = [[4, .84, .99, 0], [6, .48, 1, .09], [3, .66, .95, -.28]][shape]
  const points = [[skew, -crown, 0], [-skew, point, 0]]
  const faces = []
  for (let i = 0; i < sides; i++) {
    const angle = i * 2 * Math.PI / sides
    points.push([.82 * Math.cos(angle), -.12, .8 * Math.sin(angle)])
    const a = i + 2, b = (i + 1) % sides + 2
    faces.push([0, a, b], [1, b, a])
  }
  return { points, faces, palette }
}

function draw(ctx, gem, angle, tilt) {
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const shade = value => {
    const n = Math.max(0, Math.min(2.999, value))
    const i = Math.floor(n)
    const channels = [1, 3, 5].map(k => {
      const channel = j => parseInt(gem.palette[j].slice(k, k + 2), 16)
      return Math.round(channel(i) + (channel(i + 1) - channel(i)) * (n - i))
    })
    return 'rgb(' + channels.join(',') + ')'
  }
  const points = gem.points.map(([x, y, z]) => {
    const u = x * cos + z * sin
    const v = z * cos - x * sin
    return [u, y * Math.cos(tilt) - v * Math.sin(tilt), y * Math.sin(tilt) + v * Math.cos(tilt)]
  })
  ctx.clearRect(-1.25, -1.25, 2.5, 2.5)
  for (const face of gem.faces) {
    const [a, b, c] = face.map(i => points[i])
    const [x, y, z] = b.map((n, i) => n - a[i])
    const [u, v, w] = c.map((n, i) => n - a[i])
    const nx = y*w - z*v, ny = z*u - x*w, nz = x*v - y*u
    if (nz <= 0) continue
    const light = (.36*nz - .48*nx - .8*ny) / Math.hypot(nx, ny, nz)
    const tone = 1 + (light - .35) * 1.85
    const fill = ctx.createLinearGradient(a[0], a[1], b[0], b[1])
    fill.addColorStop(0, shade(tone + (face[0] === 0 ? 1 : 0)))
    fill.addColorStop(1, shade(tone + (face[0] === 0 ? 0 : 1)))
    ctx.beginPath()
    ctx.moveTo(a[0], a[1])
    ctx.lineTo(b[0], b[1])
    ctx.lineTo(c[0], c[1])
    ctx.closePath()
    ctx.fillStyle = ctx.strokeStyle = fill
    ctx.fill()
    ctx.lineWidth = .008
    ctx.stroke()
  }
}

const random = (min, max) => min + Math.random() * (max - min)

function createField(root) {
  // The crystals travel in page space. Only the three nearest the viewport
  // need rendering, even on long pages with many screens of content.
  const slots = Array.from(root.querySelectorAll('canvas'), canvas => {
    const ctx = canvas.getContext('2d')
    const scale = canvas.width / 2
    ctx?.setTransform(scale * .81, 0, 0, scale * .81, scale, scale)
    return { canvas, ctx }
  })
  if (slots.some(slot => !slot.ctx)) return

  let width, height, unit, top, frame, last = null, elapsed = 0
  let enabled = false
  const secondsPerScreen = 18
  const nextGap = () => random(15, 20) / secondsPerScreen
  const gems = []
  const lanes = Math.random() < .5 ? [.15, .85, .48] : [.85, .15, .52]
  let sequence = 0
  function gemAt(y, initial = false) {
    const lane = lanes[sequence++ % lanes.length]
    const foreground = !initial && lane !== lanes[2] && Math.random() < .075
    const far = lane === lanes[2] || Math.random() < .62
    return {
      y, foreground,
      lane: foreground ? (lane < .5 ? .045 : .955) : lane + random(-.075, .075),
      mesh: makeGem(Math.floor(random(0, 3)), palettes[Math.floor(random(0, palettes.length))]),
      size: foreground ? 96 : far ? random(38, 57) : random(60, 80),
      opacity: foreground ? .12 : far ? .37 : .62,
      blur: foreground ? 'blur(3px)' : far ? 'blur(.5px)' : 'none',
      spin: random(.16, .26) * (Math.random() < .5 ? -1 : 1),
      phase: random(0, Math.PI * 2),
      gap: nextGap(),
    }
  }

  function resize() {
    width = root.clientWidth
    height = root.clientHeight
    unit = Math.max(1, window.innerHeight)
    top = root.getBoundingClientRect().top + window.scrollY
    slots.forEach(slot => { slot.gem = null })
  }

  function seed() {
    const start = Math.max(0, (window.scrollY - top) / unit)
    const three = Math.random() < .35
    const first = start + (three ? random(.08, .12) : random(.18, .29))
    const step = three ? random(.39, .4) : random(.44, .54)
    for (let i = 0; i < (three ? 3 : 2); i++) gems.push(gemAt(first + i * step, true))
    const nextLane = sequence
    // Fill the earlier sections as well when opening a deep link.
    for (let y = first - nextGap(); y > -.1; y -= nextGap()) {
      gems.unshift(gemAt(y))
    }
    sequence = nextLane
  }

  function render(slot, gem) {
    const { canvas, ctx } = slot
    const side = Math.min(gem.size, width * .15, unit * .13)
    if (slot.gem !== gem) {
      slot.gem = gem
      canvas.parentElement.style.zIndex = gem.foreground ? '2' : '-1'
      canvas.style.width = canvas.style.height = side + 'px'
      canvas.style.filter = gem.blur
      canvas.style.opacity = gem.opacity
      canvas.style.visibility = 'visible'
    }
    const sway = elapsed * .29 + gem.phase
    const drift = Math.min(width * .04, 48) * Math.sin(sway)
    const x = Math.max(0, Math.min(width - side, gem.lane * width - side / 2 + drift))
    const y = gem.y * unit - side / 2
    canvas.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + (.21 * Math.sin(sway)) + 'rad)'
    draw(ctx, gem.mesh, gem.phase + gem.spin * elapsed, .23 + .35 * Math.sin(elapsed * .18))
  }

  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (last !== null && now - last < 1000 / 30) return
    const dt = last === null ? 0 : (now - last) / 1000
    last = now
    elapsed += dt
    if (!gems.length) seed()
    // Equal speed preserves spacing. Each new gem starts below Contact.
    for (const gem of gems) gem.y -= dt / secondsPerScreen
    while (gems.length > 1 && gems[0].y < -.1) gems.shift()
    while (gems[gems.length - 1].y < height / unit + .1) {
      const tail = gems[gems.length - 1]
      gems.push(gemAt(tail.y + tail.gap))
    }
    const view = (window.scrollY - top) / unit
    let used = 0
    for (const gem of gems) {
      if (gem.y < view - .075 || gem.y > view + 1.075) continue
      render(slots[used++], gem)
      if (used === slots.length) break
    }
    for (; used < slots.length; used++) {
      const slot = slots[used]
      slot.canvas.style.visibility = 'hidden'
      slot.gem = null
    }
  }

  function sync() {
    cancelAnimationFrame(frame)
    last = null
    if (enabled && !document.hidden) frame = requestAnimationFrame(tick)
  }

  resize()
  const bounds = new ResizeObserver(resize)
  bounds.observe(root)
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', sync)
  return {
    setEnabled(value) { enabled = value; sync() },
    dispose() {
      cancelAnimationFrame(frame)
      bounds.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', sync)
    },
  }
}

export default function Crystal() {
  const enabled = useMotionEnabled()
  const root = useRef(null)
  const field = useRef(null)

  useEffect(() => {
    if (enabled && !field.current) field.current = createField(root.current)
    field.current?.setEnabled(enabled)
  }, [enabled])

  useEffect(() => () => {
    field.current?.dispose()
    field.current = null
  }, [])

  return (
    <div ref={root} aria-hidden="true" className={styles.field}>
      {[0, 1, 2].map(slot => (
        <div key={slot} className={styles.layer}>
          <canvas width={180} height={180} />
        </div>
      ))}
    </div>
  )
}
