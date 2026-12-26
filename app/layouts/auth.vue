<script setup lang="ts">
const { isSnowOn } = useSnowfall()
</script>

<template>
  <div class="isolate">
    <SnowCanvas v-if="isSnowOn" />
    <slot />
  </div>
</template>
