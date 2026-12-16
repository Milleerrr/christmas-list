<script setup lang="ts">
type Flake = {
  x: number
  y: number
  radius: number
  /** Pixels per second downwards. */
  fallSpeed: number
  /** Pixels per second sideways, negative is left. */
  driftSpeed: number
  /** Where the flake is in its side-to-side sway, in radians. */
  swayAngle: number
  /** How quickly it sways back and forth, in radians per second. */
  swayRate: number
  /** Fastest sideways speed the sway adds, in pixels per second. */
  swayStrength: number
}

const FLAKE_COUNT = 150
const MAX_SECONDS_PER_FRAME = 0.1

const canvas = ref<HTMLCanvasElement | null>(null)
const colorMode = useColorMode()
const flakes: Flake[] = []
let context: CanvasRenderingContext2D | null = null
let animationFrameId = 0
let lastFrameTime: number | null = null
let screenWidth = 0
let screenHeight = 0

const randomBetween = (min: number, max: number) => {
  return min + Math.random() * (max - min)
}

const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const createRandomFlake = (): Flake => {
  return {
    x: randomBetween(0, screenWidth),
    y: randomBetween(0, screenHeight),
    radius: randomBetween(1, 4),
    fallSpeed: randomBetween(30, 120),
    driftSpeed: randomBetween(-15, 15),
    swayAngle: randomBetween(0, Math.PI * 2),
    swayRate: randomBetween(0.5, 1.5),
    swayStrength: randomBetween(10, 30)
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

const moveFlake = (flake: Flake, seconds: number) => {
  flake.swayAngle += flake.swayRate * seconds
  const swaySpeed = Math.sin(flake.swayAngle) * flake.swayStrength

  flake.y += flake.fallSpeed * seconds
  flake.x += (flake.driftSpeed + swaySpeed) * seconds
}

const keepFlakeOnScreen = (flake: Flake) => {
  const hasFallenOffBottom = flake.y - flake.radius > screenHeight
  if (hasFallenOffBottom) {
    flake.y = -flake.radius
    flake.x = randomBetween(0, screenWidth)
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

const flakeColour = () => {
  return colorMode.value === 'dark'
    ? 'rgba(255, 255, 255, 0.8)'
    : 'rgba(148, 180, 212, 0.8)'
}

const drawFlakes = (context: CanvasRenderingContext2D) => {
  context.clearRect(0, 0, screenWidth, screenHeight)
  context.fillStyle = flakeColour()

  for (const flake of flakes) {
    context.beginPath()
    context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
    context.fill()
  }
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
    moveFlake(flake, seconds)
    keepFlakeOnScreen(flake)
  }
  drawFlakes(context)

  animationFrameId = requestAnimationFrame(animateFrame)
}

const startSnowfall = () => {
  if (prefersReducedMotion()) return
  if (!canvas.value) return

  context = canvas.value.getContext('2d')
  fitCanvasToScreen()

  for (let i = 0; i < FLAKE_COUNT; i++) flakes.push(createRandomFlake())

  window.addEventListener('resize', fitCanvasToScreen)
  animationFrameId = requestAnimationFrame(animateFrame)
}

const stopSnowfall = () => {
  cancelAnimationFrame(animationFrameId)
  window.removeEventListener('resize', fitCanvasToScreen)
}

onMounted(startSnowfall)
onBeforeUnmount(stopSnowfall)
</script>

<template>
  <canvas
    ref="canvas"
    class="pointer-events-none fixed inset-0 z-50 size-full"
    aria-hidden="true"
  />
</template>
