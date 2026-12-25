<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'

const props = defineProps<{ cost: WishCost; buyerShareText?: string }>()

const { formatEstimateInDisplayCurrency } = useCostInDisplayCurrency()

const originalCostText = computed(() =>
  props.cost.costInMinorUnits === null
    ? undefined
    : formatCost(props.cost.costInMinorUnits, props.cost.costCurrency)
)
const estimatedCostText = computed(() =>
  formatEstimateInDisplayCurrency(props.cost)
)
const originalCostLabel = computed(() => `Listed as ${originalCostText.value}`)
</script>

<template>
  <UPopover v-if="estimatedCostText" :content="{ side: 'top' }">
    <button
      type="button"
      :title="originalCostLabel"
      class="block cursor-pointer underline decoration-dotted underline-offset-4"
    >
      {{ estimatedCostText }}
    </button>
    <template #content>
      <p class="px-3 py-2 text-sm">{{ originalCostLabel }}</p>
    </template>
  </UPopover>
  <span v-else-if="originalCostText" class="block whitespace-normal">
    {{ originalCostText }}
  </span>
  <span
    v-if="buyerShareText"
    class="block text-xs whitespace-normal text-muted"
  >
    {{ buyerShareText }}
  </span>
</template>
