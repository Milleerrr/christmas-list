import { expect, test } from 'vitest'
import { brushSnow } from './snow-brush'

/** A 100px wide surface at y 200, with 6px of snow in 4px columns. */
const snowySurface = () => ({
  left: 100,
  top: 200,
  width: 100,
  depths: new Float32Array(25).fill(6)
})

const bareColumns = (depths: Float32Array) =>
  [...depths].flatMap((depth, column) => (depth === 0 ? [column] : []))

test('a brush clears only the part it touches', () => {
  const snow = snowySurface()
  const at = { x: 150, y: 197 }

  brushSnow({ snow, stroke: { from: at, to: at, radius: 6 } })

  expect(bareColumns(snow.depths)).toEqual([11, 12, 13])
})

test('a fast swipe clears its whole path', () => {
  const snow = snowySurface()

  brushSnow({
    snow,
    stroke: { from: { x: 0, y: 190 }, to: { x: 300, y: 204 }, radius: 2 }
  })

  expect(bareColumns(snow.depths)).toHaveLength(25)
})

test('a steep swipe across the edge clears where it crosses', () => {
  const snow = snowySurface()

  brushSnow({
    snow,
    stroke: { from: { x: 148, y: 0 }, to: { x: 152, y: 400 }, radius: 1 }
  })

  expect(bareColumns(snow.depths)).toEqual([12])
})

test('passing above or below the snow leaves it', () => {
  const snow = snowySurface()

  for (const y of [180, 215]) {
    const stroke = { from: { x: 0, y }, to: { x: 300, y }, radius: 8 }
    expect(brushSnow({ snow, stroke })).toEqual([])
  }
  expect(bareColumns(snow.depths)).toEqual([])
})

test('it says what fell, and nothing falls from bare columns', () => {
  const snow = snowySurface()
  const at = { x: 102, y: 197 }
  const stroke = { from: at, to: at, radius: 1 }

  expect(brushSnow({ snow, stroke })).toEqual([
    { x: 102, y: 197, depth: 6, width: 4 }
  ])
  expect(brushSnow({ snow, stroke })).toEqual([])
})
