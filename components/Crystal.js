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

function floatOnce(layer, canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const random = (min, max) => min + Math.random() * (max - min)
  const gem = makeGem(Math.floor(random(0, 3)), palettes[Math.floor(random(0, palettes.length))])
  const depth = Math.random()
  const foreground = depth > .95
  const far = depth < .7
  const lane = foreground ? (Math.random() < .5 ? .04 : .96) : random(.08, .92)
  const speed = random(44, 58)
  const spin = random(.16, .26) * (Math.random() < .5 ? -1 : 1)
  const phase = random(0, Math.PI * 2)
  const delay = random(30000, 65000)
  const size = far ? random(38, 58) : foreground ? 110 : random(64, 88)
  let width, height, side, elapsed = 0, last = 0, frame, timer, started = null
  let remaining = delay, enabled = true
  let visible = false, done = false
  layer.style.zIndex = foreground ? '2' : '-1'
  canvas.style.opacity = foreground ? '.14' : far ? '.42' : '.72'
  canvas.style.filter = foreground ? 'blur(3px)' : far ? 'blur(.6px)' : 'none'
  canvas.style.visibility = 'hidden'

  function resize() {
    width = layer.clientWidth
    height = layer.clientHeight
    side = Math.min(size, width * .16)
    canvas.style.width = canvas.style.height = side + 'px'
    const scale = canvas.width / 2
    ctx.setTransform(scale * .81, 0, 0, scale * .81, scale, scale)
  }

  function tick(now) {
    if (!last) last = now
    const delta = now - last
    if (delta >= 1000 / 30) {
      last = now
      elapsed += delta
      if (height > 0) {
        const t = elapsed / 1000
        const y = height - speed * t
        if (y <= -side) {
          canvas.style.visibility = 'hidden'
          done = true
          return
        }
        const drift = Math.min(width * .045, 48) * Math.sin(phase + t * .29)
        const x = Math.max(0, Math.min(width - side, lane * width - side / 2 + drift))
        canvas.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + (.21 * Math.sin(t * .32 + phase)) + 'rad)'
        if (visible) {
          draw(ctx, gem, phase + spin * t, .23 + .35 * Math.sin(t * .18))
          canvas.style.visibility = 'visible'
        }
      }
    }
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    if (started !== null) remaining -= performance.now() - started
    started = null
    last = 0
    if (document.hidden || !enabled || done) return
    if (remaining <= 0) {
      frame = requestAnimationFrame(tick)
      return
    }
    started = performance.now()
    timer = setTimeout(() => {
      started = null
      remaining = 0
      frame = requestAnimationFrame(tick)
    }, remaining)
  }

  resize()
  const bounds = new ResizeObserver(resize)
  bounds.observe(layer)
  const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting }, { rootMargin: '100px' })
  viewport.observe(canvas)
  document.addEventListener('visibilitychange', sync)
  return { setEnabled(value) { enabled = value; sync() }, dispose() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange', sync)
    bounds.disconnect()
    viewport.disconnect()
  } }
}

export default function Crystal() {
  const enabled = useMotionEnabled()
  const layer = useRef(null)
  const canvas = useRef(null)
  const flight = useRef(null)

  useEffect(() => {
    if (enabled && !flight.current) flight.current = floatOnce(layer.current, canvas.current)
    flight.current?.setEnabled(enabled)
  }, [enabled])

  useEffect(() => () => {
    flight.current?.dispose()
    flight.current = null
  }, [])

  return (
    <div ref={layer} aria-hidden="true" className={styles.layer}>
      <canvas ref={canvas} width={240} height={240} />
    </div>
  )
}
