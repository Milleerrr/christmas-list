import { describe, expect, it } from 'vitest'
import {
  addSnow,
  MAX_SNOW_DEPTH,
  SNOW_COLUMN_WIDTH,
  snowColumnCount,
  stretchSnowDepths
} from './snowDepths'

const snowVolume = (depths: Float32Array) =>
  depths.reduce((total, depth) => total + depth, 0) * SNOW_COLUMN_WIDTH

describe('snowColumnCount', () => {
  it('has one column for every few pixels, and at least one', () => {
    expect(snowColumnCount(200)).toBe(200 / SNOW_COLUMN_WIDTH)
    expect(snowColumnCount(1)).toBe(1)
  })
})

describe('addSnow', () => {
  it('heaps the snow around where the flake landed', () => {
    const depths = new Float32Array(30)

    addSnow({ depths, column: 15, volume: 40 })

    expect(snowVolume(depths)).toBeCloseTo(40)
    expect(depths[15]).toBeGreaterThan(depths[12]!)
    expect(depths[0]).toBe(0)
    expect(depths[29]).toBe(0)
  })

  it('never piles higher than the maximum depth', () => {
    const depths = new Float32Array(10)

    for (let flake = 0; flake < 100; flake++) {
      addSnow({ depths, column: 0, volume: 500 })
    }

    expect(Math.max(...depths)).toBeLessThanOrEqual(MAX_SNOW_DEPTH)
  })

  it('smooths a steep pile into its neighbours', () => {
    const depths = new Float32Array(30)
    depths[15] = 10

    addSnow({ depths, column: 15, volume: 0 })

    expect(depths[15]).toBeLessThan(10)
    expect(depths[16]).toBeGreaterThan(0)
  })

  it('leaves a brushed patch alone until snow lands near it', () => {
    const depths = new Float32Array(60).fill(8)
    depths.fill(0, 40, 50)

    addSnow({ depths, column: 10, volume: 40 })

    expect(Array.from(depths.slice(40, 50))).toEqual(Array(10).fill(0))
  })
})

describe('stretchSnowDepths', () => {
  it('keeps the shape of the snow at a new width', () => {
    const depths = Float32Array.from([0, 0, 8, 8])

    const stretched = stretchSnowDepths({ depths, columns: 8 })

    expect(Array.from(stretched)).toEqual([0, 0, 0, 2, 6, 8, 8, 8])
  })

  it('starts bare when there was no snow yet', () => {
    const depths = new Float32Array(0)

    expect(Array.from(stretchSnowDepths({ depths, columns: 3 }))).toEqual([
      0, 0, 0
    ])
  })

  it('does not blur a brushed patch while the width keeps changing', () => {
    const original = new Float32Array(75).fill(8)
    original.fill(0, 30, 40)

    let depths = original
    for (let columns = 74; columns >= 50; columns--) {
      depths = stretchSnowDepths({ depths, columns })
    }
    depths = stretchSnowDepths({ depths, columns: 75 })

    expect(Array.from(depths)).toEqual(Array.from(original))
  })

  it('keeps snow that landed between two widths', () => {
    const narrow = stretchSnowDepths({
      depths: new Float32Array(20),
      columns: 10
    })
    narrow[5] = 6

    const wide = stretchSnowDepths({ depths: narrow, columns: 20 })

    expect(Math.max(...wide)).toBeGreaterThan(0)
  })
})
