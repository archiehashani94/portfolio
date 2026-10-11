import type { KoiConfig } from './koiFish'

export type Point = { x: number; y: number }
export type PondSize = { width: number; height: number }

export type KoiState = {
  spine: Point[]
  heading: number
  turnRate: number
  phase: number
  boost: number
  burst: number
  clock: number
}

export type KoiGeometry = {
  body: string
  sheen: string
  fin: string
  pectoralLeft: string
  pectoralRight: string
  patches: Array<{ cx: number; cy: number; rx: number; ry: number; rotation: number }>
  eyes: [Point, Point]
}

export const SPINE_POINTS = 16

const TAU = Math.PI * 2
const MAX_HALF_WIDTH = 0.105
const PROFILE: Array<[number, number]> = [
  [0, 0.34],
  [0.06, 0.62],
  [0.14, 0.84],
  [0.3, 1],
  [0.46, 0.94],
  [0.62, 0.74],
  [0.78, 0.5],
  [0.9, 0.32],
  [1, 0.24],
]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const lerp = (a: number, b: number, amount: number) => a + (b - a) * amount
const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
const fixed = (value: number) => value.toFixed(2)
const degrees = (radians: number) => (radians * 180) / Math.PI

function halfWidthAt(t: number) {
  for (let i = 1; i < PROFILE.length; i += 1) {
    const [t1, w1] = PROFILE[i]
    if (t <= t1) {
      const [t0, w0] = PROFILE[i - 1]
      return lerp(w0, w1, (t - t0) / (t1 - t0))
    }
  }
  return PROFILE[PROFILE.length - 1][1]
}

export function createKoiState(config: KoiConfig, pond: PondSize): KoiState {
  const length = config.length * pond.width
  const segment = length / (SPINE_POINTS - 1)
  const { x, y, heading } = config.start
  const head = { x: x * pond.width, y: y * pond.height }

  return {
    spine: Array.from({ length: SPINE_POINTS }, (_, index) => ({
      x: head.x - Math.cos(heading) * segment * index,
      y: head.y - Math.sin(heading) * segment * index,
    })),
    heading,
    turnRate: 0,
    phase: config.seed,
    boost: 0,
    burst: 0,
    clock: 0,
  }
}

export function rescaleKoi(state: KoiState, scaleX: number, scaleY: number) {
  state.spine.forEach((point) => {
    point.x *= scaleX
    point.y *= scaleY
  })
}

export function stepKoi(
  state: KoiState,
  config: KoiConfig,
  dt: number,
  pond: PondSize,
  pointer: Point | null,
  otherHeads: Point[],
) {
  const length = config.length * pond.width
  const head = state.spine[0]
  state.clock += dt
  const time = state.clock + config.seed

  // Lazy wandering.
  let turn =
    (Math.sin(time * config.wander[0]) * 0.65 + Math.sin(time * config.wander[1] + 1.7) * 0.35) *
    config.maxTurn *
    0.55

  const steerTo = (target: Point, gain: number, limit: number) =>
    clamp(wrapAngle(Math.atan2(target.y - head.y, target.x - head.x) - state.heading) * gain, -limit, limit)

  // Keep the fish inside the pond - proactive boundary avoidance.
  // Gently steers back toward the center before reaching the pond edge,
  // keeping both fishes comfortably visible within the pond.
  const boundX = length * 0.5
  const boundY = length * 0.45
  const distLeft = head.x - boundX
  const distRight = pond.width - boundX - head.x
  const distTop = head.y - boundY
  const distBottom = pond.height - boundY - head.y

  const minWallDist = Math.min(distLeft, distRight, distTop, distBottom)
  const centerTarget = { x: pond.width * 0.5, y: pond.height * 0.5 }

  if (minWallDist < 0) {
    // Past the soft boundary: firm steering back to center
    const intensity = clamp(Math.abs(minWallDist) / (length * 0.35), 0, 1)
    const steerForce = steerTo(centerTarget, 3.8, config.maxTurn * 1.8)
    turn = lerp(turn, steerForce, 0.55 + intensity * 0.45)
  } else if (minWallDist < length * 0.35) {
    // Approaching wall: smooth anticipatory turn inward
    const proximity = 1 - minWallDist / (length * 0.35)
    const steerForce = steerTo(centerTarget, 2.2, config.maxTurn * 1.3)
    turn = lerp(turn, steerForce, proximity * 0.6)
  }

  // Keep a little distance from other koi.
  otherHeads.forEach((other) => {
    const distance = Math.hypot(head.x - other.x, head.y - other.y)
    const radius = length * 0.8
    if (distance < radius) {
      const away = { x: head.x + (head.x - other.x), y: head.y + (head.y - other.y) }
      turn = lerp(turn, steerTo(away, 2.8, config.maxTurn * 1.4), (1 - distance / radius) * 0.75)
    }
  })

  // Swim away from the pointer.
  let targetBoost = 0
  if (pointer) {
    const radius = pond.width * 0.26
    let nearest = head
    let nearestDistance = Infinity
    for (let i = 0; i < state.spine.length; i += 4) {
      const point = state.spine[i]
      const distance = Math.hypot(point.x - pointer.x, point.y - pointer.y)
      if (distance < nearestDistance) {
        nearest = point
        nearestDistance = distance
      }
    }
    if (nearestDistance < radius) {
      const fear = 1 - nearestDistance / radius
      const away = { x: head.x + (nearest.x - pointer.x), y: head.y + (nearest.y - pointer.y) }
      turn = lerp(turn, steerTo(away, 4, config.maxTurn * 2.2), fear)
      targetBoost = fear * 1.4
    }
  }

  state.boost += (targetBoost - state.boost) * Math.min(1, dt * 5)
  state.turnRate += (turn - state.turnRate) * Math.min(1, dt * 4)
  state.heading += state.turnRate * dt

  const speedMultiplier = 1 + state.boost * 1.1 + state.burst * 1.4
  const turning = Math.min(1, Math.abs(state.turnRate) / config.maxTurn)
  const speed =
    config.speed * length * speedMultiplier * (0.92 + 0.08 * Math.sin(time * 0.8)) * (1 - turning * 0.25)

  head.x += Math.cos(state.heading) * speed * dt
  head.y += Math.sin(state.heading) * speed * dt

  // Every body segment follows the one in front of it.
  const segment = length / (SPINE_POINTS - 1)
  for (let i = 1; i < state.spine.length; i += 1) {
    const previous = state.spine[i - 1]
    const current = state.spine[i]
    const dx = current.x - previous.x
    const dy = current.y - previous.y
    const distance = Math.hypot(dx, dy) || 1
    current.x = previous.x + (dx / distance) * segment
    current.y = previous.y + (dy / distance) * segment
  }

  state.phase += dt * TAU * (0.85 + 0.55 * speedMultiplier)
}

export function finShape(length: number) {
  const reach = length * 0.27
  const wide = length * 0.1
  const root = length * 0.02
  return [
    `M0 ${fixed(root)}`,
    `C${fixed(reach * 0.3)} ${fixed(wide * 0.9)} ${fixed(reach * 0.72)} ${fixed(wide * 1.15)} ${fixed(reach)} ${fixed(wide * 0.85)}`,
    `Q${fixed(reach * 0.78)} ${fixed(wide * 0.3)} ${fixed(reach * 0.7)} 0`,
    `Q${fixed(reach * 0.78)} ${fixed(-wide * 0.3)} ${fixed(reach)} ${fixed(-wide * 0.85)}`,
    `C${fixed(reach * 0.72)} ${fixed(-wide * 1.15)} ${fixed(reach * 0.3)} ${fixed(-wide * 0.9)} 0 ${fixed(-root)}Z`,
  ].join('')
}

export function pectoralShape(length: number) {
  const reach = length * 0.17
  const wide = length * 0.06
  return [
    'M0 0',
    `C${fixed(reach * 0.2)} ${fixed(wide * 0.9)} ${fixed(reach * 0.7)} ${fixed(wide * 1.2)} ${fixed(reach)} ${fixed(wide * 0.7)}`,
    `C${fixed(reach * 0.7)} ${fixed(wide * 0.2)} ${fixed(reach * 0.35)} ${fixed(-wide * 0.1)} 0 0Z`,
  ].join('')
}

function closedSmoothPath(points: Point[]) {
  const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
  const start = mid(points[points.length - 1], points[0])
  let path = `M${fixed(start.x)} ${fixed(start.y)}`
  points.forEach((point, index) => {
    const end = mid(point, points[(index + 1) % points.length])
    path += `Q${fixed(point.x)} ${fixed(point.y)} ${fixed(end.x)} ${fixed(end.y)}`
  })
  return `${path}Z`
}

const transformAt = (x: number, y: number, angle: number, extra = '') =>
  `translate(${fixed(x)} ${fixed(y)}) rotate(${fixed(degrees(angle))})${extra}`

export function buildGeometry(state: KoiState, config: KoiConfig, length: number): KoiGeometry {
  const count = state.spine.length
  const direction = (points: Point[], i: number) => {
    const before = points[Math.max(i - 1, 0)]
    const after = points[Math.min(i + 1, count - 1)]
    const dx = after.x - before.x
    const dy = after.y - before.y
    const size = Math.hypot(dx, dy) || 1
    return { x: dx / size, y: dy / size }
  }

  // Travelling wave that gets stronger towards the tail.
  const points = state.spine.map((point, i) => {
    const t = i / (count - 1)
    const d = direction(state.spine, i)
    const sway = Math.sin(state.phase - t * 3) * length * 0.045 * (0.15 + Math.pow(t, 1.5) * 0.85)
    return { x: point.x - d.y * sway, y: point.y + d.x * sway }
  })

  const tangents = points.map((_, i) => direction(points, i))
  const normals = tangents.map((d) => ({ x: -d.y, y: d.x }))
  const widths = points.map((_, i) => halfWidthAt(i / (count - 1)) * MAX_HALF_WIDTH * length)

  const left = points.map((p, i) => ({ x: p.x + normals[i].x * widths[i], y: p.y + normals[i].y * widths[i] }))
  const right = points.map((p, i) => ({ x: p.x - normals[i].x * widths[i], y: p.y - normals[i].y * widths[i] }))
  const snout = {
    x: points[0].x - tangents[0].x * length * 0.03,
    y: points[0].y - tangents[0].y * length * 0.03,
  }
  const body = closedSmoothPath([snout, ...left, ...right.reverse()])

  const sheen = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${fixed(p.x)} ${fixed(p.y)}`).join('')

  const tail = points[count - 1]
  const tailAngle = Math.atan2(tangents[count - 1].y, tangents[count - 1].x)
  const finAngle = tailAngle + Math.sin(state.phase - 3.8) * 0.4

  const pectoralIndex = Math.round(0.2 * (count - 1))
  const pectoralAngle = Math.atan2(tangents[pectoralIndex].y, tangents[pectoralIndex].x)
  const flap = 0.55 + Math.sin(state.phase) * 0.18
  const pectoralBase = (side: 1 | -1) => ({
    x: points[pectoralIndex].x + normals[pectoralIndex].x * widths[pectoralIndex] * 0.9 * side,
    y: points[pectoralIndex].y + normals[pectoralIndex].y * widths[pectoralIndex] * 0.9 * side,
  })
  const pecLeft = pectoralBase(1)
  const pecRight = pectoralBase(-1)

  const patches = config.patches.map((patch) => {
    const position = patch.t * (count - 1)
    const i0 = Math.floor(position)
    const i1 = Math.min(i0 + 1, count - 1)
    const f = position - i0
    const width = lerp(widths[i0], widths[i1], f) * patch.offset * 0.9
    const nx = lerp(normals[i0].x, normals[i1].x, f)
    const ny = lerp(normals[i0].y, normals[i1].y, f)
    return {
      cx: lerp(points[i0].x, points[i1].x, f) + nx * width,
      cy: lerp(points[i0].y, points[i1].y, f) + ny * width,
      rx: patch.radius * length * 1.3,
      ry: patch.radius * length,
      rotation: degrees(Math.atan2(lerp(tangents[i0].y, tangents[i1].y, f), lerp(tangents[i0].x, tangents[i1].x, f))),
    }
  })

  const eyeIndex = 2
  const eye = (side: 1 | -1) => ({
    x: points[eyeIndex].x + normals[eyeIndex].x * widths[eyeIndex] * 0.78 * side,
    y: points[eyeIndex].y + normals[eyeIndex].y * widths[eyeIndex] * 0.78 * side,
  })

  return {
    body,
    sheen,
    fin: transformAt(tail.x, tail.y, finAngle),
    pectoralLeft: transformAt(pecLeft.x, pecLeft.y, pectoralAngle + flap),
    pectoralRight: transformAt(pecRight.x, pecRight.y, pectoralAngle - flap, ' scale(1 -1)'),
    patches,
    eyes: [eye(1), eye(-1)],
  }
}
