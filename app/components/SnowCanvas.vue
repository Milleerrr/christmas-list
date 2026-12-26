<script setup lang="ts">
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
}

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

const canvas = ref<HTMLCanvasElement | null>(null)
const colorMode = useColorMode()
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

const createRandomFlake = (): Flake => {
  const closeness = Math.random()

  return {
    x: randomBetween({ min: 0, max: screenWidth }),
    y: randomBetween({ min: 0, max: screenHeight }),
    radius: 1 + closeness * 7,
    opacity: 0.4 + closeness * 0.5,
    fallSpeed: 30 + closeness * 80 + randomBetween({ min: -10, max: 10 }),
    driftSpeed: randomBetween({ min: -15, max: 15 }),
    swayAngle: randomBetween({ min: 0, max: Math.PI * 2 }),
    swayRate: randomBetween({ min: 0.5, max: 1.5 }),
    swayStrength: randomBetween({ min: 10, max: 30 }),
    rotation: randomBetween({ min: 0, max: Math.PI * 2 }),
    spinSpeed: randomBetween({ min: -1, max: 1 }),
    spriteIndex: Math.floor(Math.random() * SPRITE_COUNT)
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

const keepFlakeOnScreen = (flake: Flake) => {
  const hasFallenOffBottom = flake.y - flake.radius > screenHeight
  if (hasFallenOffBottom) {
    flake.y = -flake.radius
    flake.x = randomBetween({ min: 0, max: screenWidth })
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

const drawDot = ({
  context,
  flake
}: {
  context: CanvasRenderingContext2D
  flake: Flake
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
  context.clearRect(0, 0, screenWidth, screenHeight)
  context.fillStyle = flakeColour()

  for (const flake of flakes) {
    context.globalAlpha = flake.opacity
    if (flake.radius < MIN_CRYSTAL_RADIUS) drawDot({ context, flake })
    else drawCrystal({ context, flake })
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

  for (const flake of flakes) {
    moveFlake({ flake, seconds })
    keepFlakeOnScreen(flake)
  }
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

  window.addEventListener('resize', fitCanvasToScreen)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  if (!document.hidden) startAnimation()
}

const stopSnowfall = () => {
  stopAnimation()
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
