<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'
import type { Currency } from '#shared/utils/cost'

const props = defineProps<{
  cost: WishCost
  label: string
  save: (cost: WishCost) => Promise<void>
}>()

const { formatEstimate } = useCostConversion()
const estimatedCostText = computed(() => formatEstimate(props.cost))

const formatCostForInput = ({ costInMinorUnits, costCurrency }: WishCost) =>
  costInMinorUnits === null ? '' : formatCost(costInMinorUnits, costCurrency)

const typedCostText = ref(formatCostForInput(props.cost))
const selectedCurrency = ref(props.cost.costCurrency)
const isTypedCostRejected = ref(false)

let hasUnsavedTyping = false

const showCost = (cost: WishCost) => {
  typedCostText.value = formatCostForInput(cost)
  selectedCurrency.value = cost.costCurrency
  isTypedCostRejected.value = false
}

const readTypedCost = (): WishCost | undefined =>
  typedCostText.value.trim()
    ? parseCost(typedCostText.value, selectedCurrency.value)
    : { costInMinorUnits: null, costCurrency: selectedCurrency.value }

watch(
  () => [props.cost.costInMinorUnits, props.cost.costCurrency] as const,
  (_, [costInMinorUnits, costCurrency]) => {
    const isShowingPreviousCost =
      !hasUnsavedTyping &&
      typedCostText.value ===
        formatCostForInput({ costInMinorUnits, costCurrency })
    if (isShowingPreviousCost) showCost(props.cost)
  }
)

const saveChanges = async () => {
  hasUnsavedTyping = false

  const snapshot = typedCostText.value
  const cost = readTypedCost() ?? {
    costInMinorUnits: props.cost.costInMinorUnits,
    costCurrency: selectedCurrency.value
  }
  selectedCurrency.value = cost.costCurrency

  const isAlreadySaved =
    cost.costInMinorUnits === props.cost.costInMinorUnits &&
    cost.costCurrency === props.cost.costCurrency
  if (isAlreadySaved) return

  try {
    await props.save(cost)
  } catch {
    if (typedCostText.value === snapshot) showCost(props.cost)
  }
}

const { saveAfterTypingStops, saveNow, cancelPendingSave } =
  useDebouncedSaveQueue(saveChanges)

const saveWhileTyping = () => {
  hasUnsavedTyping = true
  isTypedCostRejected.value = false
  saveAfterTypingStops()
}

const finishEditing = () => {
  const typedCost = readTypedCost()
  if (typedCost) showCost(typedCost)
  else isTypedCostRejected.value = true
  saveNow()
}

const saveSelectedCurrency = (costCurrency: Currency) => {
  const typedCost = readTypedCost()
  selectedCurrency.value = costCurrency
  if (typedCost)
    typedCostText.value = formatCostForInput({ ...typedCost, costCurrency })
  saveNow()
}

const discardTypedCost = (event: KeyboardEvent) => {
  cancelPendingSave()
  hasUnsavedTyping = false
  showCost(props.cost)
  ;(event.target as HTMLInputElement).blur()
}

const currencyOptions = CURRENCIES.map(currency => ({
  label: currencySymbols[currency],
  value: currency
}))
</script>

<template>
  <div class="min-w-36">
    <div class="flex w-full items-center">
      <input
        v-model="typedCostText"
        type="text"
        inputmode="decimal"
        :aria-label="label"
        :aria-invalid="isTypedCostRejected"
        class="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm text-default outline-none"
        @input="saveWhileTyping"
        @blur="finishEditing"
        @keydown.enter="($event.target as HTMLInputElement).blur()"
        @keydown.escape="discardTypedCost"
      />
      <USelect
        :model-value="selectedCurrency"
        :items="currencyOptions"
        :aria-label="`Currency of ${label}`"
        variant="none"
        size="sm"
        class="me-1 w-14 shrink-0"
        @update:model-value="saveSelectedCurrency"
      />
    </div>
    <p
      v-if="estimatedCostText"
      class="px-3 pb-2 text-sm whitespace-normal text-muted"
    >
      ({{ estimatedCostText }})
    </p>
    <p
      v-if="isTypedCostRejected"
      role="alert"
      class="px-3 pb-2 text-xs whitespace-normal text-error"
    >
      Not saved. Enter an amount of 0 or more, like 45 or $45.50.
    </p>
  </div>
</template>
