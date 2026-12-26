<script setup lang="ts">
defineProps<{ title: string; error: unknown }>()
</script>

<template>
  <div v-snow-surface="`error-alert-${title}`" class="rounded-lg bg-default">
    <UAlert
      :title
      :description="apiErrorMessage(error)"
      icon="i-lucide-circle-alert"
      color="error"
      variant="subtle"
    />
  </div>
</template>
