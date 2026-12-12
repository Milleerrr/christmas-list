<script setup lang="ts">
import type { WishType } from '#shared/types/wish'

defineProps<{
  field: WishType
  value: string | null
}>()
</script>

<template>
  <ULink
    v-if="field === 'link' && value"
    :to="value"
    :title="value"
    target="_blank"
    rel="noopener noreferrer"
    class="flex items-center gap-1.5 text-primary"
  >
    <span class="truncate underline">{{ value }}</span>
    <UIcon
      name="i-lucide-external-link"
      class="size-3.5 shrink-0"
    />
  </ULink>
  <span
    v-else
    :title="value ?? undefined"
    class="block truncate"
  >{{ value }}</span>
</template>
