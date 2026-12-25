<script setup lang="ts">
const { isSnowOn, toggleSnow } = useSnowfall()
</script>

<template>
  <div class="flex items-center gap-1">
    <DisplayCurrencySelect />
    <UColorModeButton />
    <UButton
      icon="i-lucide-snowflake"
      :aria-label="isSnowOn ? 'Turn off snow' : 'Turn on snow'"
      :aria-pressed="isSnowOn"
      color="neutral"
      :variant="isSnowOn ? 'soft' : 'ghost'"
      @click="toggleSnow"
    />
  </div>
</template>
