<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'

defineProps<{ cost: WishCost; share?: string }>()
</script>

<template>
  <span v-if="cost.costMinor !== null" class="block">
    {{ formatCost(cost.costMinor, cost.costCurrency) }}
  </span>
  <span v-if="share" class="block text-xs text-muted">{{ share }}</span>
</template>
