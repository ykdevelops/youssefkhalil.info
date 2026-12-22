import * as THREE from 'three'
import GlobeBackground from './GlobeBackground'

// Shadow, midtone, lit face and highlight sampled from the intro illustration.
const palettes = [
  ['#130e57', '#2924a7', '#177ac4', '#28dcf2'],
  ['#431269', '#bc2185', '#ff6750', '#ffd47b'],
  ['#103b89', '#048bb9', '#13dbe8', '#93fffa'],
  ['#201059', '#641883', '#e53389', '#ff9861'],
]

const random = (min, max) => min + Math.random() * (max - min)

function makeGem(shape, palette) {
  // Preserve the three faceted crystal silhouettes and their gradient colors.
  const [sides, crown, point, skew] = [[4, .84, .99, 0], [6, .48, 1, .09], [3, .66, .95, -.28]][shape]
  const points = [new THREE.Vector3(skew, crown, 0), new THREE.Vector3(-skew, -point, 0)]
  for (let i = 0; i < sides; i++) {
    const angle = i * 2 * Math.PI / sides
    points.push(new THREE.Vector3(.82 * Math.cos(angle), .12, .8 * Math.sin(angle)))
  }

  const positions = [], colors = []
  const tones = palette.map(color => new THREE.Color(color))
  const light = new THREE.Vector3(-.48, .8, .36).normalize()
  const shade = value => {
    const tone = THREE.MathUtils.clamp(value, 0, 2.999)
    return tones[Math.floor(tone)].clone().lerp(tones[Math.floor(tone) + 1], tone % 1)
  }

  for (let i = 0; i < sides; i++) {
    const a = i + 2, b = (i + 1) % sides + 2
    for (const indices of [[0, a, b], [1, b, a]]) {
      const vertices = indices.map(index => points[index])
      const normal = vertices[1].clone().sub(vertices[0]).cross(vertices[2].clone().sub(vertices[0])).normalize()
      const center = vertices[0].clone().add(vertices[1]).add(vertices[2]).divideScalar(3)
      if (normal.dot(center) < 0) {
        normal.negate()
        ;[vertices[1], vertices[2]] = [vertices[2], vertices[1]]
      }
      const tone = 1 + (normal.dot(light) - .35) * 1.85
      vertices.forEach((vertex, index) => {
        const color = shade(tone + (index === 0 ? (indices[0] === 0 ? 1 : 0) : (indices[0] === 0 ? 0 : 1)))
        positions.push(vertex.x, vertex.y, vertex.z)
        colors.push(color.r, color.g, color.b)
      })
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeBoundingSphere()
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
  }))
}

function createInterior(scene, camera) {
  const gems = []
  const visible = new Map()
  const lanes = Math.random() < .5 ? [-1, 1, 0] : [1, -1, 0]
  const gap = () => random(15, 20) / 18
  let index = 0, time = 0

  function create(y) {
    const lane = lanes[index++ % 3]
    return {
      y, gap: gap(), lane: lane * .51 + random(-.1, .1),
      z: random(-.28, .28), size: random(.049, .087),
      shape: Math.floor(random(0, 3)), palette: palettes[Math.floor(random(0, palettes.length))],
      phase: random(0, Math.PI * 2),
      spin: random(.16, .26) * (Math.random() < .5 ? -1 : 1),
    }
  }

  function remove(gem, mesh) {
    scene.remove(mesh)
    mesh.geometry.dispose()
    mesh.material.dispose()
    visible.delete(gem)
  }

  function update(dt, config, height) {
    height = Math.max(1, height)
    const view = window.scrollY / height
    const end = document.documentElement.scrollHeight / height
    time += dt

    // Keep the current two or three initial crystals and 15 to 20 second intervals.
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

    const active = gems.filter(gem => gem.y > view && gem.y < view + 1)
    for (const [gem, mesh] of visible) {
      if (!active.includes(gem)) remove(gem, mesh)
    }

    const center = new THREE.Vector3(0, 0, config.z)
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const aspect = camera.aspect
    for (const gem of active) {
      let mesh = visible.get(gem)
      if (!mesh) {
        mesh = makeGem(gem.shape, gem.palette)
        visible.set(gem, mesh)
        scene.add(mesh)
      }

      const progress = gem.y - view
      const sway = time * .29 + gem.phase
      // Camera rays cover the whole viewport, like the original globe.
      const x = gem.lane + .065 * Math.sin(sway)
      const y = 1 - 2 * progress
      const ray = new THREE.Vector3(x * aspect * tan, y * tan, -1).normalize()

      // The camera is inside the original sphere. Intersect each ray with
      // its inner wall and place the crystal well before that wall.
      const b = ray.dot(center)
      const exit = b + Math.sqrt(b * b + config.radius * config.radius - center.lengthSq())
      mesh.position.copy(ray).multiplyScalar(exit * (.43 + gem.z * .32))

      // Preserve the crystal's screen size independently of the larger globe.
      const screenRadius = gem.size * Math.min(aspect, 1) * .48
      const desired = screenRadius * 2 * tan * -mesh.position.z
      // The entire rotating mesh stays inside the spherical volume.
      const clearance = config.radius - mesh.position.distanceTo(center)
      const maxScale = clearance / Math.max(1.1, mesh.geometry.boundingSphere.radius + mesh.geometry.boundingSphere.center.length())
      mesh.scale.setScalar(Math.min(desired, maxScale * .95))
      mesh.rotation.set(.23 + .35 * Math.sin(time * .18), gem.phase + gem.spin * time, .21 * Math.sin(sway))
      const fade = Math.min(1, progress * 10, (1 - progress) * 10)
      mesh.material.opacity = fade * (.56 + .52 * gem.z)
      // The sphere wall is behind the interior gems as seen from its camera.
      mesh.renderOrder = 1
    }
  }

  return {
    update,
    dispose() {
      for (const [gem, mesh] of visible) remove(gem, mesh)
    },
  }
}

export default function Crystal({ paused, reduced }) {
  return <GlobeBackground paused={paused || reduced} reduced={reduced} createInterior={createInterior} />
}
