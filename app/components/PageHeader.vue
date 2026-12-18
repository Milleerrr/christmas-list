<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<template>
  <div class="flex items-center gap-4">
    <h1 v-if="title" class="text-2xl font-semibold text-highlighted">
      {{ title }}
    </h1>
    <slot />
    <AppearanceActions class="ms-auto" />
  </div>
</template>
