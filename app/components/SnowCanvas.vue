<script setup lang="ts">
import type { SnowSurface } from '~/composables/useSnowSurfaces'
import type { LooseFlake } from '~/utils/looseSnow'

type Flake = {
  x: number
  y: number
  radius: number
  opacity: number
  fallSpeed: number
  driftSpeed: number
  swayAngle: number
  swayRate: number
  swayStrength: number
  rotation: number
  spinSpeed: number
  spriteIndex: number
  /** Surfaces it falls past before it settles, so lower rows get snow too. */
  surfacesToPass: number
}

type MeasuredSurface = { surface: SnowSurface; box: DOMRect }

type Branch = {
  position: number
  length: number
}

type FlakeDesign = {
  branches: Branch[]
  hasCentreHexagon: boolean
}

const FLAKE_COUNT = 300
const MAX_SECONDS_PER_FRAME = 0.1
const MIN_CRYSTAL_RADIUS = 3
const SPRITE_COUNT = 5
const SPRITE_SIZE = 64
const ARM_COUNT = 6
const SURFACE_LAYERS = 6
const SECONDS_TO_FULL_DEPTH = 20
const SLOWEST_FALL_SPEED = 30
const FALL_SPEED_SPREAD = 80
const SETTLED_SNOW_OPACITY = 0.9

const canvas = ref<HTMLCanvasElement | null>(null)
const colorMode = useColorMode()
const { listSnowSurfaces } = useSnowSurfaces()
const { startBrushing, stopBrushing, takeStrokes } = useSnowBrush()
let looseFlakes: LooseFlake[] = []
const flakes: Flake[] = []
const designs: FlakeDesign[] = []
let sprites: HTMLCanvasElement[] = []
let context: CanvasRenderingContext2D | null = null
let animationFrameId = 0
let isAnimationRunning = false
let lastFrameTime: number | null = null
let screenWidth = 0
let screenHeight = 0

const randomBetween = ({ min, max }: { min: number; max: number }) => {
  return min + Math.random() * (max - min)
}

const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const flakeColour = () => {
  return colorMode.value === 'dark'
    ? 'rgb(255, 255, 255)'
    : 'rgb(148, 180, 212)'
}

const createRandomDesign = (): FlakeDesign => {
  const branchCount = Math.floor(randomBetween({ min: 1, max: 4 }))
  const branches: Branch[] = []

  for (let i = 0; i < branchCount; i++) {
    const position = randomBetween({ min: 0.3, max: 0.85 })
    branches.push({
      position,
      length: randomBetween({ min: 0.15, max: 0.4 }) * (1 - position + 0.3)
    })
  }

  return { branches, hasCentreHexagon: Math.random() < 0.5 }
}

const drawArm = ({
  sprite,
  armLength,
  design
}: {
  sprite: CanvasRenderingContext2D
  armLength: number
  design: FlakeDesign
}) => {
  sprite.moveTo(0, 0)
  sprite.lineTo(0, -armLength)

  const branchAngle = Math.PI / 3
  for (const branch of design.branches) {
    const branchY = -armLength * branch.position
    const branchLength = armLength * branch.length
    const dx = branchLength * Math.sin(branchAngle)
    const dy = branchLength * Math.cos(branchAngle)

    sprite.moveTo(0, branchY)
    sprite.lineTo(-dx, branchY - dy)
    sprite.moveTo(0, branchY)
    sprite.lineTo(dx, branchY - dy)
  }
}

const drawCentreHexagon = ({
  sprite,
  size
}: {
  sprite: CanvasRenderingContext2D
  size: number
}) => {
  for (let corner = 0; corner <= ARM_COUNT; corner++) {
    const angle = (corner * Math.PI * 2) / ARM_COUNT
    const x = Math.sin(angle) * size
    const y = -Math.cos(angle) * size

    if (corner === 0) sprite.moveTo(x, y)
    else sprite.lineTo(x, y)
  }
}

const createSprite = (design: FlakeDesign) => {
  const devicePixelRatio = window.devicePixelRatio || 1
  const sprite = document.createElement('canvas')
  sprite.width = SPRITE_SIZE * devicePixelRatio
  sprite.height = SPRITE_SIZE * devicePixelRatio

  const spriteContext = sprite.getContext('2d')
  if (!spriteContext) return sprite

  const armLength = SPRITE_SIZE / 2 - 2
  spriteContext.scale(devicePixelRatio, devicePixelRatio)
  spriteContext.translate(SPRITE_SIZE / 2, SPRITE_SIZE / 2)
  spriteContext.strokeStyle = flakeColour()
  spriteContext.lineWidth = 2.5
  spriteContext.lineCap = 'round'
  spriteContext.lineJoin = 'round'

  spriteContext.beginPath()

  for (let arm = 0; arm < ARM_COUNT; arm++) {
    drawArm({ sprite: spriteContext, armLength, design })
    spriteContext.rotate((Math.PI * 2) / ARM_COUNT)
  }

  if (design.hasCentreHexagon) {
    drawCentreHexagon({ sprite: spriteContext, size: armLength * 0.2 })
  }
  spriteContext.stroke()

  return sprite
}

const createSprites = () => {
  if (designs.length === 0) {
    for (let i = 0; i < SPRITE_COUNT; i++) designs.push(createRandomDesign())
  }
  sprites = designs.map(createSprite)
}

const randomSurfacesToPass = () => Math.floor(Math.random() * SURFACE_LAYERS)

const createRandomFlake = (): Flake => {
  const closeness = Math.random()

  return {
    x: randomBetween({ min: 0, max: screenWidth }),
    y: randomBetween({ min: 0, max: screenHeight }),
    radius: 1 + closeness * 7,
    opacity: 0.4 + closeness * 0.5,
    fallSpeed:
      SLOWEST_FALL_SPEED +
      closeness * FALL_SPEED_SPREAD +
      randomBetween({ min: -10, max: 10 }),
    driftSpeed: randomBetween({ min: -15, max: 15 }),
    swayAngle: randomBetween({ min: 0, max: Math.PI * 2 }),
    swayRate: randomBetween({ min: 0.5, max: 1.5 }),
    swayStrength: randomBetween({ min: 10, max: 30 }),
    rotation: randomBetween({ min: 0, max: Math.PI * 2 }),
    spinSpeed: randomBetween({ min: -1, max: 1 }),
    spriteIndex: Math.floor(Math.random() * SPRITE_COUNT),
    surfacesToPass: randomSurfacesToPass()
  }
}

const fitCanvasToScreen = () => {
  if (!canvas.value || !context) return
  const devicePixelRatio = window.devicePixelRatio || 1

  screenWidth = window.innerWidth
  screenHeight = window.innerHeight

  canvas.value.width = Math.round(screenWidth * devicePixelRatio)
  canvas.value.height = Math.round(screenHeight * devicePixelRatio)

  context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
}

const moveFlake = ({ flake, seconds }: { flake: Flake; seconds: number }) => {
  flake.swayAngle += flake.swayRate * seconds
  const swaySpeed = Math.sin(flake.swayAngle) * flake.swayStrength

  flake.y += flake.fallSpeed * seconds
  flake.x += (flake.driftSpeed + swaySpeed) * seconds
  flake.rotation += flake.spinSpeed * seconds
}

const startNewFall = (flake: Flake) => {
  flake.x = randomBetween({ min: 0, max: screenWidth })
  flake.surfacesToPass = randomSurfacesToPass()
}

const keepFlakeOnScreen = (flake: Flake) => {
  const hasFallenOffBottom = flake.y - flake.radius > screenHeight
  if (hasFallenOffBottom) {
    flake.y = -flake.radius
    startNewFall(flake)
  }

  const hasDriftedOffLeft = flake.x < -flake.radius
  if (hasDriftedOffLeft) {
    flake.x = screenWidth + flake.radius
  }

  const hasDriftedOffRight = flake.x > screenWidth + flake.radius
  if (hasDriftedOffRight) {
    flake.x = -flake.radius
  }
}

const measureSurfaces = () => {
  const measured: MeasuredSurface[] = []

  for (const surface of listSnowSurfaces()) {
    const box = surface.element.getBoundingClientRect()
    if (box.width === 0) continue

    const columns = snowColumnCount(box.width)
    if (surface.depths.length !== columns) {
      surface.depths = stretchSnowDepths({ depths: surface.depths, columns })
    }
    if (box.top > 0 && box.top < screenHeight) {
      measured.push({ surface, box })
    }
  }
  return measured
}

// Enough that a surface fills in about SECONDS_TO_FULL_DEPTH on any screen size.
const snowPerFlake = () => {
  const meanFallSpeed = SLOWEST_FALL_SPEED + FALL_SPEED_SPREAD / 2
  const flakesPerPixelPerSecond =
    (FLAKE_COUNT * meanFallSpeed) /
    (screenWidth * screenHeight * SURFACE_LAYERS)
  return MAX_SNOW_DEPTH / SECONDS_TO_FULL_DEPTH / flakesPerPixelPerSecond
}

const settleFlake = ({
  flake,
  previousY,
  surfaces
}: {
  flake: Flake
  previousY: number
  surfaces: MeasuredSurface[]
}) => {
  for (const { surface, box } of surfaces) {
    const hasCrossedTopEdge = previousY < box.top && flake.y >= box.top
    if (!hasCrossedTopEdge) continue
    if (flake.x < box.left || flake.x >= box.right) continue

    if (flake.surfacesToPass > 0) {
      flake.surfacesToPass--
      continue
    }

    const { depths } = surface
    const column = Math.floor(
      ((flake.x - box.left) / box.width) * depths.length
    )
    addSnow({ depths, column, volume: snowPerFlake() })

    // Back above the screen by the distance it had left to fall, so catching
    // flakes does not make it snow harder higher up.
    flake.y -= screenHeight
    startNewFall(flake)
    return
  }
}

const drawSettledSnow = ({
  context,
  surfaces
}: {
  context: CanvasRenderingContext2D
  surfaces: MeasuredSurface[]
}) => {
  context.globalAlpha = SETTLED_SNOW_OPACITY

  for (const { surface, box } of surfaces) {
    const columnWidth = box.width / surface.depths.length
    // Reaches just under the element, which hides it, so no seam shows.
    const base = box.top + 1

    context.beginPath()
    context.moveTo(box.left, base)
    context.lineTo(box.left, box.top)
    surface.depths.forEach((depth, column) => {
      const fromLeft = (column + 0.5) * columnWidth
      // Thins towards the ends, to sit on rounded corners.
      const height = Math.min(depth, fromLeft, box.width - fromLeft)
      context.lineTo(box.left + fromLeft, box.top - height)
    })
    context.lineTo(box.right, box.top)
    context.lineTo(box.right, base)
    context.fill()
  }
}

const brushSettledSnow = ({
  surfaces,
  seconds
}: {
  surfaces: MeasuredSurface[]
  seconds: number
}) => {
  for (const stroke of takeStrokes()) {
    const speed = swipeSpeed({ stroke, seconds })

    for (const { surface, box } of surfaces) {
      const { left, top, width } = box
      const snow = { left, top, width, depths: surface.depths }
      const cleared = brushSnow({ snow, stroke })
      addLooseFlakes({ flakes: looseFlakes, cleared, speed })
    }
  }
}

const drawDot = ({
  context,
  flake
}: {
  context: CanvasRenderingContext2D
  flake: Pick<Flake, 'x' | 'y' | 'radius'>
}) => {
  context.beginPath()
  context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
  context.fill()
}

const drawCrystal = ({
  context,
  flake
}: {
  context: CanvasRenderingContext2D
  flake: Flake
}) => {
  const sprite = sprites[flake.spriteIndex]
  if (!sprite) return
  const size = flake.radius * 2

  context.save()
  context.translate(flake.x, flake.y)
  context.rotate(flake.rotation)
  context.drawImage(sprite, -flake.radius, -flake.radius, size, size)
  context.restore()
}

const drawFlakes = (context: CanvasRenderingContext2D) => {
  for (const flake of flakes) {
    context.globalAlpha = flake.opacity
    if (flake.radius < MIN_CRYSTAL_RADIUS) drawDot({ context, flake })
    else drawCrystal({ context, flake })
  }
  for (const flake of looseFlakes) {
    context.globalAlpha = flake.opacity
    drawDot({ context, flake })
  }
  context.globalAlpha = 1
}

const secondsSinceLastFrame = (now: number) => {
  const seconds = lastFrameTime === null ? 0 : (now - lastFrameTime) / 1000
  lastFrameTime = now
  return Math.min(seconds, MAX_SECONDS_PER_FRAME)
}

const animateFrame = (now: number) => {
  if (!context) return
  const seconds = secondsSinceLastFrame(now)

  const surfaces = measureSurfaces()

  for (const flake of flakes) {
    const previousY = flake.y
    moveFlake({ flake, seconds })
    settleFlake({ flake, previousY, surfaces })
    keepFlakeOnScreen(flake)
  }
  brushSettledSnow({ surfaces, seconds })
  looseFlakes = fallLooseFlakes({
    flakes: looseFlakes,
    seconds,
    screen: { width: screenWidth, height: screenHeight }
  })

  context.clearRect(0, 0, screenWidth, screenHeight)
  context.fillStyle = flakeColour()
  drawSettledSnow({ context, surfaces })
  drawFlakes(context)

  animationFrameId = requestAnimationFrame(animateFrame)
}

const startAnimation = () => {
  if (isAnimationRunning) return
  isAnimationRunning = true
  lastFrameTime = null
  animationFrameId = requestAnimationFrame(animateFrame)
}

const stopAnimation = () => {
  if (!isAnimationRunning) return
  isAnimationRunning = false
  cancelAnimationFrame(animationFrameId)
}

const handleVisibilityChange = () => {
  if (!context) return
  if (document.hidden) stopAnimation()
  else startAnimation()
}

const startSnowfall = () => {
  if (prefersReducedMotion()) return
  if (!canvas.value) return

  context = canvas.value.getContext('2d')
  fitCanvasToScreen()
  createSprites()

  for (let i = 0; i < FLAKE_COUNT; i++) flakes.push(createRandomFlake())

  startBrushing()
  window.addEventListener('resize', fitCanvasToScreen)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  if (!document.hidden) startAnimation()
}

const stopSnowfall = () => {
  stopAnimation()
  stopBrushing()
  window.removeEventListener('resize', fitCanvasToScreen)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
}

watch(
  () => colorMode.value,
  () => {
    if (context) createSprites()
  }
)

onMounted(startSnowfall)
onBeforeUnmount(stopSnowfall)
</script>

<template>
  <canvas
    ref="canvas"
    class="pointer-events-none fixed inset-0 -z-10 size-full"
    aria-hidden="true"
  />
</template>
