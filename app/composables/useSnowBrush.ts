import type { BrushStroke, Point } from '#shared/utils/snow-brush'

const MOUSE_RADIUS = 6
const FINGER_RADIUS = 14
/** How far a finger moves before we can tell a swipe from a scroll. */
const GESTURE_DISTANCE = 8

type Finger = { start: Point; last: Point; isSwipe: boolean | null }

/**
 * Follows the mouse and fingers, and collects the path they take between
 * frames. It only listens, so clicking, selecting and scrolling still work.
 */
export const useSnowBrush = () => {
  let strokes: BrushStroke[] = []
  let lastMouse: Point | null = null
  const fingers = new Map<number, Finger>()

  const handlePointerMove = (event: PointerEvent) => {
    // Fingers are followed by touch events, which keep coming while scrolling.
    if (event.pointerType === 'touch') return

    const to = { x: event.clientX, y: event.clientY }
    strokes.push({ from: lastMouse ?? to, to, radius: MOUSE_RADIUS })
    lastMouse = to
  }

  const forgetMouse = () => {
    lastMouse = null
  }

  const handleTouchMove = (event: TouchEvent) => {
    for (const touch of event.changedTouches) {
      const to = { x: touch.clientX, y: touch.clientY }
      const finger = fingers.get(touch.identifier)
      if (!finger) {
        fingers.set(touch.identifier, { start: to, last: to, isSwipe: null })
        continue
      }

      if (finger.isSwipe === null) {
        const dx = Math.abs(to.x - finger.start.x)
        const dy = Math.abs(to.y - finger.start.y)
        if (Math.hypot(dx, dy) < GESTURE_DISTANCE) continue
        // A finger moving up or down is scrolling the page, not brushing it.
        finger.isSwipe = dx > dy
      }
      if (!finger.isSwipe) continue

      strokes.push({ from: finger.last, to, radius: FINGER_RADIUS })
      finger.last = to
    }
  }

  const handleTouchStart = (event: TouchEvent) => {
    for (const touch of event.changedTouches) {
      const at = { x: touch.clientX, y: touch.clientY }
      fingers.set(touch.identifier, { start: at, last: at, isSwipe: null })
    }
  }

  const handleTouchEnd = (event: TouchEvent) => {
    for (const touch of event.changedTouches) fingers.delete(touch.identifier)
  }

  const startBrushing = () => {
    const options = { passive: true }
    window.addEventListener('pointermove', handlePointerMove, options)
    window.addEventListener('touchstart', handleTouchStart, options)
    window.addEventListener('touchmove', handleTouchMove, options)
    window.addEventListener('touchend', handleTouchEnd, options)
    window.addEventListener('touchcancel', handleTouchEnd, options)
    document.documentElement.addEventListener('pointerleave', forgetMouse)
  }

  const stopBrushing = () => {
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('touchstart', handleTouchStart)
    window.removeEventListener('touchmove', handleTouchMove)
    window.removeEventListener('touchend', handleTouchEnd)
    window.removeEventListener('touchcancel', handleTouchEnd)
    document.documentElement.removeEventListener('pointerleave', forgetMouse)
    takeStrokes()
    fingers.clear()
    forgetMouse()
  }

  /** The strokes made since this was last called. */
  const takeStrokes = () => {
    const taken = strokes
    strokes = []
    return taken
  }

  return { startBrushing, stopBrushing, takeStrokes }
}
