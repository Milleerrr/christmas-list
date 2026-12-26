import type { BrushStroke, ClearedSnow, Point } from './snowBrush'

export type LooseFlake = Point & {
  radius: number
  opacity: number
  speedX: number
  speedY: number
}

export const MAX_LOOSE_FLAKES = 120
/** How much brushed snow, in square pixels, makes one flake. */
const SNOW_PER_FLAKE = 30
const GRAVITY = 300
const MAX_FALL_SPEED = 140
/** How much of the brush's speed a flake picks up, and at most how fast. */
const SWIPE_CARRY = 0.25
const MAX_SWIPE_SPEED = 120

const clampSwipe = (speed: number) =>
  Math.min(MAX_SWIPE_SPEED, Math.max(-MAX_SWIPE_SPEED, speed * SWIPE_CARRY))

/** How fast the brush moved, for a stroke made over one frame. */
export function swipeSpeed({
  stroke: { from, to },
  seconds
}: {
  stroke: BrushStroke
  seconds: number
}): Point {
  if (seconds <= 0) return { x: 0, y: 0 }
  return { x: (to.x - from.x) / seconds, y: (to.y - from.y) / seconds }
}

/** Adds flakes for brushed snow, moving with the swipe that brushed it. */
export function addLooseFlakes({
  flakes,
  cleared,
  speed,
  random = Math.random
}: {
  flakes: LooseFlake[]
  cleared: ClearedSnow[]
  speed: Point
  random?: () => number
}) {
  for (const { x, y, depth, width } of cleared) {
    if (flakes.length >= MAX_LOOSE_FLAKES) return
    if (random() >= (depth * width) / SNOW_PER_FLAKE) continue

    flakes.push({
      x,
      y,
      radius: 1 + random() * 1.5,
      opacity: 0.6 + random() * 0.3,
      speedX: clampSwipe(speed.x) + (random() - 0.5) * 40,
      speedY: clampSwipe(speed.y) - random() * 30
    })
  }
}

/** Moves the flakes on, and returns those still on the screen. */
export function fallLooseFlakes({
  flakes,
  seconds,
  screen
}: {
  flakes: LooseFlake[]
  seconds: number
  screen: { width: number; height: number }
}) {
  for (const flake of flakes) {
    flake.speedY = Math.min(MAX_FALL_SPEED, flake.speedY + GRAVITY * seconds)
    flake.x += flake.speedX * seconds
    flake.y += flake.speedY * seconds
  }

  return flakes.filter(
    ({ x, y, radius }) =>
      y - radius <= screen.height &&
      x + radius >= 0 &&
      x - radius <= screen.width
  )
}
