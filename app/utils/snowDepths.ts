export const MAX_SNOW_DEPTH = 10
export const SECONDS_TO_FULL_DEPTH = 20
export const SNOW_COLUMN_WIDTH = 4

const FOOTPRINT_COLUMNS = 8
const STEEPEST_STEP = 1.5

export const snowColumnCount = (width: number) =>
  Math.max(1, Math.round(width / SNOW_COLUMN_WIDTH))

export const stretchSnowDepths = (depths: Float32Array, columns: number) => {
  const stretched = new Float32Array(columns)
  if (depths.length === 0) return stretched

  const scale = depths.length / columns
  const lastColumn = depths.length - 1
  for (let column = 0; column < columns; column++) {
    const source = Math.min(
      lastColumn,
      Math.max(0, (column + 0.5) * scale - 0.5)
    )
    const left = Math.floor(source)
    const right = Math.min(lastColumn, left + 1)
    const mix = source - left
    stretched[column] = depths[left]! * (1 - mix) + depths[right]! * mix
  }
  return stretched
}

const smoothSteepSnow = ({
  depths,
  from,
  to
}: {
  depths: Float32Array
  from: number
  to: number
}) => {
  const first = Math.max(0, from)
  const last = Math.min(depths.length - 1, to)

  for (let column = first; column < last; column++) {
    const difference = depths[column]! - depths[column + 1]!
    const excess = Math.abs(difference) - STEEPEST_STEP
    if (excess <= 0) continue

    const moved = (Math.sign(difference) * excess) / 2
    depths[column] = depths[column]! - moved
    depths[column + 1] = depths[column + 1]! + moved
  }
}

/** Heaps a flake's snow around one column, thickest in the middle. */
export const addSnow = ({
  depths,
  column,
  volume
}: {
  depths: Float32Array
  column: number
  /** Square pixels of snow, seen side on. */
  volume: number
}) => {
  const start = column - FOOTPRINT_COLUMNS / 2
  let totalWeight = 0
  for (let step = 1; step <= FOOTPRINT_COLUMNS; step++) {
    totalWeight += Math.sin((Math.PI * step) / (FOOTPRINT_COLUMNS + 1))
  }

  for (let step = 1; step <= FOOTPRINT_COLUMNS; step++) {
    const target = start + step - 1
    if (target < 0 || target >= depths.length) continue

    const weight = Math.sin((Math.PI * step) / (FOOTPRINT_COLUMNS + 1))
    const added = (volume * weight) / totalWeight / SNOW_COLUMN_WIDTH
    depths[target] = Math.min(MAX_SNOW_DEPTH, depths[target]! + added)
  }

  smoothSteepSnow({
    depths,
    from: start - 2,
    to: start + FOOTPRINT_COLUMNS + 2
  })
}
