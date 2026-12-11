<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
</script>

<template>
  <UMain>
    <UContainer class="flex flex-col gap-6 py-10">
      <UAlert
        :title="error.status ? `Error ${error.status}` : 'Error'"
        :description="error.message"
        icon="i-lucide-circle-alert"
        color="error"
        variant="subtle"
      />
      <UButton
        label="Go back home"
        icon="i-lucide-home"
        to="/"
        class="self-start"
      />
    </UContainer>
  </UMain>
</template>
