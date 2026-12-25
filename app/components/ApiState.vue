<script setup lang="ts">
defineProps<{ loading: boolean; error: unknown; errorTitle: string }>()
</script>

<template>
  <p v-if="loading" class="text-muted">Loading…</p>
  <ApiErrorAlert v-else-if="error" :title="errorTitle" :error />
  <slot v-else />
</template>
