<script setup lang="ts">
defineProps<{ title: string; error: unknown }>()
</script>

<template>
  <UAlert
    :title
    :description="apiErrorMessage(error)"
    icon="i-lucide-circle-alert"
    color="error"
    variant="subtle"
  />
</template>
