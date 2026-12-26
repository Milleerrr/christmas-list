<script setup lang="ts">
defineProps<{ title: string; error: unknown }>()
</script>

<template>
  <OpaqueBackdrop v-snow-surface="`error-alert-${title}`">
    <UAlert
      :title
      :description="apiErrorMessage(error)"
      icon="i-lucide-circle-alert"
      color="error"
      variant="subtle"
    />
  </OpaqueBackdrop>
</template>
