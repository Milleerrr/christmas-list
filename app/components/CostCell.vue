<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'
import type { Currency } from '#shared/utils/cost'

const props = defineProps<{
  cost: WishCost
  label: string
  save: (cost: WishCost) => Promise<void>
}>()

const { formatEstimateInDisplayCurrency } = useCostInDisplayCurrency()
const estimatedCostText = computed(() =>
  formatEstimateInDisplayCurrency(props.cost)
)

const formatCostForInput = ({ costInMinorUnits, costCurrency }: WishCost) =>
  costInMinorUnits === null ? '' : formatCost(costInMinorUnits, costCurrency)

const readSavedCost = (): WishCost => ({
  costInMinorUnits: props.cost.costInMinorUnits,
  costCurrency: props.cost.costCurrency
})

let lastSubmittedCost = readSavedCost()
const typedCostText = ref(formatCostForInput(lastSubmittedCost))
const selectedCurrency = ref(lastSubmittedCost.costCurrency)
const isTypedCostRejected = ref(false)

const resetInputToLastSubmittedCost = () => {
  typedCostText.value = formatCostForInput(lastSubmittedCost)
  selectedCurrency.value = lastSubmittedCost.costCurrency
  isTypedCostRejected.value = false
}

// Saves run one at a time, so the last one typed is the one that stays.
let saveQueue = Promise.resolve()
let queuedSaveCount = 0

const syncWithSavedCost = () => {
  // While saves are queued, the saved Cost is older than what was typed.
  if (queuedSaveCount) return

  const isInputUntouched =
    typedCostText.value === formatCostForInput(lastSubmittedCost)
  lastSubmittedCost = readSavedCost()
  if (isInputUntouched) resetInputToLastSubmittedCost()
}

watch(
  () => [props.cost.costInMinorUnits, props.cost.costCurrency],
  syncWithSavedCost
)

const queueCostSave = (cost: WishCost) => {
  const isSameAsLastSubmitted =
    cost.costInMinorUnits === lastSubmittedCost.costInMinorUnits &&
    cost.costCurrency === lastSubmittedCost.costCurrency
  lastSubmittedCost = cost
  resetInputToLastSubmittedCost()
  if (isSameAsLastSubmitted) return

  queuedSaveCount++
  saveQueue = saveQueue.then(async () => {
    try {
      await props.save(cost)
    } catch {
      // The caller has already told the owner.
    } finally {
      await nextTick()
      queuedSaveCount--
      syncWithSavedCost()
    }
  })
}

const saveTypedCost = () => {
  if (!typedCostText.value.trim())
    return queueCostSave({
      costInMinorUnits: null,
      costCurrency: selectedCurrency.value
    })

  const cost = parseCost(typedCostText.value, selectedCurrency.value)
  if (cost) queueCostSave(cost)
  else isTypedCostRejected.value = true
}

const saveSelectedCurrency = (costCurrency: Currency) => {
  const rejectedText = isTypedCostRejected.value
    ? typedCostText.value
    : undefined
  queueCostSave({
    costInMinorUnits: lastSubmittedCost.costInMinorUnits,
    costCurrency
  })
  if (rejectedText === undefined) return

  typedCostText.value = rejectedText
  isTypedCostRejected.value = true
}

const discardTypedCost = (event: KeyboardEvent) => {
  resetInputToLastSubmittedCost()
  ;(event.target as HTMLInputElement).blur()
}

const currencyOptions = currencies.map(currency => ({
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
        @input="isTypedCostRejected = false"
        @blur="saveTypedCost"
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
      Not saved. Enter an amount from 0 to 9,999,999.99, like 45 or $45.50.
    </p>
  </div>
</template>
