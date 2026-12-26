import { expect, test } from 'vitest'
import {
  addLooseFlakes,
  fallLooseFlakes,
  MAX_LOOSE_FLAKES,
  type LooseFlake
} from './loose-snow'

const screen = { width: 400, height: 300 }
const patch = { x: 100, y: 100, depth: 8, width: 4 }

test('brushed snow moves with the swipe', () => {
  const flakes: LooseFlake[] = []

  addLooseFlakes({
    flakes,
    cleared: [patch],
    swipeSpeed: { x: 400, y: 0 },
    random: () => 0.5
  })

  expect(flakes).toHaveLength(1)
  expect(flakes[0]?.speedX).toBeGreaterThan(0)
})

test('only so many loose flakes exist at once', () => {
  const flakes: LooseFlake[] = []

  addLooseFlakes({
    flakes,
    cleared: Array.from({ length: 1000 }, () => patch),
    swipeSpeed: { x: 0, y: 0 },
    random: () => 0
  })

  expect(flakes).toHaveLength(MAX_LOOSE_FLAKES)
})

test('loose flakes fall, and go once they leave the screen', () => {
  const flake = { ...patch, radius: 2, opacity: 1, speedX: 0, speedY: 0 }

  let flakes = fallLooseFlakes({ flakes: [flake], seconds: 0.1, screen })
  expect(flake.y).toBeGreaterThan(patch.y)

  for (let frame = 0; frame < 100; frame++)
    flakes = fallLooseFlakes({ flakes, seconds: 0.1, screen })
  expect(flakes).toEqual([])
})
