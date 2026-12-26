<script setup lang="ts">
import type { CostAmount } from '#shared/utils/cost'

const props = defineProps<{ cost: CostAmount; buyerShareText?: string }>()

const { formatEstimate } = useCostConversion()

const originalCostText = computed(() =>
  formatCost(props.cost.costInMinorUnits, props.cost.costCurrency)
)
const estimatedCostText = computed(() => formatEstimate(props.cost))
</script>

<template>
  <UPopover
    v-if="estimatedCostText"
    mode="hover"
    enable-touch
    :content="{ side: 'top' }"
  >
    <button
      type="button"
      class="block cursor-help underline decoration-dotted underline-offset-4"
    >
      {{ estimatedCostText }}
    </button>
    <template #content>
      <p class="px-3 py-2 text-sm">Listed as {{ originalCostText }}</p>
    </template>
  </UPopover>
  <span v-else class="block whitespace-normal">
    {{ originalCostText }}
  </span>
  <span
    v-if="buyerShareText"
    class="block text-xs whitespace-normal text-muted"
  >
    {{ buyerShareText }}
  </span>
</template>
