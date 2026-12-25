<script setup lang="ts">
import type { Currency } from '#shared/utils/cost'

// Vue can't derive props from the row type, so they are spelled out.
defineProps<{
  costMinor: number
  costCurrency: Currency
}>()

const formatConverted = useConvertedCost()
</script>

<template>
  {{ formatCost(costMinor, costCurrency) }}
  <span class="inline-block">
    {{ formatConverted({ costMinor, costCurrency }) }}
  </span>
</template>
