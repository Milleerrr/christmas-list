<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'

defineProps<{ cost: WishCost; buyerShareText?: string }>()
</script>

<template>
  <span v-if="cost.costMinor !== null" class="block">
    {{ formatCost(cost.costMinor, cost.costCurrency) }}
  </span>
  <span v-if="buyerShareText" class="block text-xs text-muted">{{
    buyerShareText
  }}</span>
</template>
