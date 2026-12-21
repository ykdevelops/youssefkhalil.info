import { useEffect, useRef } from 'react'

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


// Orthographic projection of a unit sphere. Split the wireframe at the
// equator of the view so the near lines always pass over the crystals.
function wireframe(rotation, mobile) {
  const front = new Path2D()
  const back = new Path2D()
  const tilt = .26
  const c = Math.cos(tilt), s = Math.sin(tilt)
  const count = mobile ? 14 : 20

  function curve(start, end, steps, point) {
    let prev
    for (let i = 0; i <= steps; i++) {
      const [x,y,z] = point(start + (end - start) * i / steps)
      const p = [x, y*c - z*s, y*s + z*c]
      if (prev) {
        const path = p[2] + prev[2] > 0 ? front : back
        path.moveTo(prev[0], prev[1])
        path.lineTo(p[0], p[1])
      }
      prev = p
    }
  }
  for (let i = 1; i < count; i++) {
    const angle = Math.PI * i / count
    const r = Math.sin(angle), y = Math.cos(angle)
    curve(0, 2*Math.PI, 112, t => [r*Math.cos(t), y, r*Math.sin(t)])
  }
  const lines = mobile ? 18 : 28
  for (let i = 0; i < lines; i++) {
    const a = rotation + 2*Math.PI*i/lines
    const x = Math.cos(a), z = Math.sin(a)
    curve(0, Math.PI, 64, t => [x*Math.sin(t), Math.cos(t), z*Math.sin(t)])
  }
  return { front, back }
}

function createField() {
  const gems = []
  const lanes = Math.random() < .5 ? [-1, 1, 0] : [1, -1, 0]
  let index = 0
  const gap = () => random(15, 20) / 18
  function create(y) {
    const lane = lanes[index++ % 3]
    return {
      y, gap: gap(), lane: lane * .51 + random(-.1, .1),
      z: random(-.28, .28), size: random(.049, .087),
      mesh: makeGem(Math.floor(random(0, 3)), palettes[Math.floor(random(0, palettes.length))]),
      phase: random(0, Math.PI * 2),
      spin: random(.16, .26) * (Math.random() < .5 ? -1 : 1),
    }
  }

  return function update(view, end, dt) {
    if (!gems.length) {
      const three = Math.random() < .35
      const first = view + (three ? random(.13, .17) : random(.2, .3))
      const step = three ? .35 : .48
      for (let i = 0; i < (three ? 3 : 2); i++) gems.push(create(first + i * step))
      for (let y = first - gap(); y > -.1; y -= gap()) gems.unshift(create(y))
    }
    for (const gem of gems) gem.y -= dt / 18
    while (gems.length > 1 && gems[0].y < -.1) gems.shift()
    while (gems[gems.length - 1].y < end + .1) {
      const tail = gems[gems.length - 1]
      gems.push(create(tail.y + tail.gap))
    }
    return gems.filter(gem => gem.y > view && gem.y < view + 1)
  }
}

function pose(gem, progress, time) {
  const sway = time * .29 + gem.phase
  // Reserve a bounding ball for every rotated vertex and the facet stroke.
  // The remaining horizontal chord narrows towards both poles.
  const limit = 1 - 1.1 * gem.size - .015
  const halfHeight = Math.sqrt(limit * limit - gem.z * gem.z)
  const y = (progress * 2 - 1) * halfHeight
  const chord = Math.sqrt(Math.max(0, halfHeight * halfHeight - y * y))
  const x = chord * (gem.lane + .065 * Math.sin(sway))
  const fade = Math.min(1, progress * 10, (1 - progress) * 10)
  return { x, y, roll: .21 * Math.sin(sway), alpha: fade * (.56 + .52 * gem.z) }
}

function createScene(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const field = createField()
  let paused = true, reduced = true, frame, last = null, time = 0
  let radius, height, end, mobile
  function paint(dt) {
    const view = window.scrollY / height
    const grid = wireframe(.12 + time * .02 + window.scrollY * .00002, mobile)
    ctx.clearRect(-1.1, -1.1, 2.2, 2.2)
    ctx.lineWidth = 1 / radius
    ctx.strokeStyle = 'rgba(255,255,255,.038)'
    ctx.stroke(grid.back)
    ctx.save()
    ctx.beginPath()
    ctx.arc(0, 0, 1, 0, 2*Math.PI)
    ctx.clip()
    if (!reduced) {
      const gems = field(view, end, dt).sort((a,b) => a.z - b.z)
      for (const gem of gems) {
        const pos = pose(gem, gem.y - view, time)
        ctx.save()
        ctx.translate(pos.x, pos.y)
        ctx.rotate(pos.roll)
        ctx.scale(gem.size, gem.size)
        ctx.globalAlpha = pos.alpha
        draw(ctx, gem.mesh, gem.phase + gem.spin*time, .23 + .35*Math.sin(time*.18))
        ctx.restore()
      }
    }
    ctx.restore()
    ctx.strokeStyle = 'rgba(255,255,255,.098)'
    ctx.stroke(grid.front)
    ctx.strokeStyle = 'rgba(255,255,255,.16)'
    ctx.beginPath()
    ctx.arc(0, 0, 1, 0, 2*Math.PI)
    ctx.stroke()
  }

  function resize() {
    const width = canvas.clientWidth
    height = Math.max(1, canvas.clientHeight)
    mobile = width < 768
    radius = Math.max(1, Math.min(width, height) * .48)
    const ratio = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(radius*ratio, 0, 0, radius*ratio, canvas.width/2, canvas.height/2)
    end = document.documentElement.scrollHeight / height
    paint(0)
  }

  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (last !== null && now - last < 1000 / 30) return
    const dt = last === null ? 0 : Math.min(.1, (now - last) / 1000)
    last = now
    time += dt
    paint(dt)
  }
  function sync() {
    cancelAnimationFrame(frame)
    last = null
    if (!paused && !reduced && !document.hidden) frame = requestAnimationFrame(tick)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  observer.observe(document.body)
  document.addEventListener('visibilitychange', sync)
  return {
    setMotion(stop, reduce) {
      paused = stop
      reduced = reduce
      resize()
      sync()
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    },
  }
}

export default function Crystal({ paused, reduced }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  useEffect(() => {
    scene.current = createScene(canvas.current)
    return () => scene.current?.dispose()
  }, [])
  useEffect(() => {
    scene.current?.setMotion(paused, reduced)
  }, [paused, reduced])
  return <div className="globe-background" aria-hidden="true"><canvas ref={canvas} /></div>
}
