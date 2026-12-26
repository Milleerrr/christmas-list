export type Point = { x: number; y: number }

/** Part of a mouse's or finger's path, in viewport pixels. */
export type BrushStroke = { from: Point; to: Point; radius: number }

/** The snow lying along one surface's top edge, placed in the viewport. */
type SettledSnow = {
  left: number
  top: number
  width: number
  depths: Float32Array
}

export type ClearedSnow = Point & { depth: number; width: number }

const distanceToSegment = ({
  point,
  from,
  to
}: {
  point: Point
  from: Point
  to: Point
}) => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const lengthSquared = dx * dx + dy * dy
  const projection = (point.x - from.x) * dx + (point.y - from.y) * dy
  const along =
    lengthSquared === 0
      ? 0
      : Math.min(1, Math.max(0, projection / lengthSquared))

  return Math.hypot(
    point.x - (from.x + dx * along),
    point.y - (from.y + dy * along)
  )
}

/** Whether the stroke comes within its radius of an upright column of snow. */
const touchesColumn = ({
  stroke: { from, to, radius },
  x,
  top,
  bottom
}: {
  stroke: BrushStroke
  x: number
  top: number
  bottom: number
}) => {
  const crossesColumn =
    from.x !== to.x && (x - from.x) * (x - to.x) <= 0
      ? from.y + ((to.y - from.y) * (x - from.x)) / (to.x - from.x)
      : null
  if (crossesColumn !== null && crossesColumn >= top && crossesColumn <= bottom)
    return true

  // The paths don't cross, so the closest points include one of the four ends.
  const distanceToColumn = (end: Point) =>
    Math.hypot(end.x - x, end.y - Math.min(bottom, Math.max(top, end.y)))

  return (
    distanceToColumn(from) <= radius ||
    distanceToColumn(to) <= radius ||
    distanceToSegment({ point: { x, y: top }, from, to }) <= radius ||
    distanceToSegment({ point: { x, y: bottom }, from, to }) <= radius
  )
}

/** Sets the depths the stroke passes through to zero, and says what fell. */
export function brushSnow({
  snow: { left, top, width, depths },
  stroke
}: {
  snow: SettledSnow
  stroke: BrushStroke
}): ClearedSnow[] {
  const { from, to, radius } = stroke
  const columnWidth = width / depths.length
  const firstColumn = Math.max(
    0,
    Math.floor((Math.min(from.x, to.x) - radius - left) / columnWidth)
  )
  const lastColumn = Math.min(
    depths.length - 1,
    Math.floor((Math.max(from.x, to.x) + radius - left) / columnWidth)
  )
  const cleared: ClearedSnow[] = []

  for (let column = firstColumn; column <= lastColumn; column++) {
    const depth = depths[column] ?? 0
    if (depth <= 0) continue

    const x = left + (column + 0.5) * columnWidth
    if (!touchesColumn({ stroke, x, top: top - depth, bottom: top })) continue

    depths[column] = 0
    cleared.push({ x, y: top - depth / 2, depth, width: columnWidth })
  }

  return cleared
}
