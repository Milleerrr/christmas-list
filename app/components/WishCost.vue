<script setup lang="ts">
import type { Currency } from '#shared/utils/cost'

// Vue can't derive props from the row type, so they are spelled out.
defineProps<{
  costMinor: number | null
  costCurrency: Currency
  share?: { costMinor: number; before?: string; after?: string }
}>()

const convertedText = useConvertedCost()
</script>

<template>
  <div class="whitespace-normal">
    <span v-if="costMinor !== null" class="block">
      {{ formatCost(costMinor, costCurrency) }}
      <span class="inline-block">
        {{ convertedText(costMinor, costCurrency) }}
      </span>
    </span>
    <span v-if="share" class="block text-xs text-muted">
      {{ share.before }}
      {{ formatCost(share.costMinor, costCurrency) }}
      <span class="inline-block">
        {{ convertedText(share.costMinor, costCurrency) }}
      </span>
      {{ share.after }}
    </span>
  </div>
</template>
