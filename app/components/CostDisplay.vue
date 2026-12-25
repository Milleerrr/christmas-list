<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'

defineProps<{ cost: WishCost; share?: string }>()

const { formatWithConverted } = useConvertedCost()
</script>

<template>
  <span v-if="cost.costMinor !== null" class="block whitespace-normal">
    {{ formatWithConverted(cost.costMinor, cost.costCurrency) }}
  </span>
  <span v-if="share" class="block text-xs whitespace-normal text-muted">
    {{ share }}
  </span>
</template>
