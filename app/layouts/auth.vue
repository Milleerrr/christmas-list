<script setup lang="ts">
const { isSnowOn } = useSnowfall()
</script>

<template>
  <div>
    <SnowfallOverlay v-if="isSnowOn" />
    <slot />
  </div>
</template>
