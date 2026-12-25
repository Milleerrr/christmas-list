<script setup lang="ts">
import type { Currency } from '#shared/utils/cost'

// Vue can't derive props from the row type, so they are spelled out.
defineProps<{
  costMinor: number | null
  costCurrency: Currency
  share?: string
}>()
</script>

<template>
  <span v-if="costMinor !== null" class="block">
    {{ formatCost(costMinor, costCurrency) }}
  </span>
  <span v-if="share" class="block text-xs text-muted">{{ share }}</span>
</template>
