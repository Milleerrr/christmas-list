<script setup lang="ts">
import type { Currency } from '#shared/utils/cost'

// Vue can't derive props from the row type, so they are spelled out.
defineProps<{
  costMinor: number | null
  costCurrency: Currency
  share?: { costMinor: number; holder: 'viewer' | 'each' }
}>()
</script>

<template>
  <div class="whitespace-normal">
    <span v-if="costMinor !== null" class="block">
      <CostAmount :cost-minor :cost-currency />
    </span>
    <span v-if="share" class="block text-xs text-muted">
      <template v-if="share.holder === 'viewer'">Your share</template>
      <CostAmount :cost-minor="share.costMinor" :cost-currency />
      <template v-if="share.holder === 'each'">each</template>
    </span>
  </div>
</template>
