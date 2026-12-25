<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'

const props = defineProps<{ cost: WishCost; share?: string }>()

const { formatConverted } = useConvertedCost()

const original = computed(() =>
  props.cost.costMinor === null
    ? undefined
    : formatCost(props.cost.costMinor, props.cost.costCurrency)
)
const converted = computed(() => formatConverted(props.cost))
const listedAs = computed(() => `Listed as ${original.value}`)
</script>

<template>
  <!-- Opens above, so it doesn't cover the share underneath. -->
  <UPopover v-if="converted" :content="{ side: 'top' }">
    <button
      type="button"
      :title="listedAs"
      class="block cursor-pointer underline decoration-dotted underline-offset-4"
    >
      {{ converted }}
    </button>
    <template #content>
      <p class="px-3 py-2 text-sm">{{ listedAs }}</p>
    </template>
  </UPopover>
  <span v-else-if="original" class="block whitespace-normal">
    {{ original }}
  </span>
  <span v-if="share" class="block text-xs whitespace-normal text-muted">
    {{ share }}
  </span>
</template>
