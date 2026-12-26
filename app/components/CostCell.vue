<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'
import type { Currency } from '#shared/utils/cost'

const props = defineProps<{
  cost: WishCost
  label: string
  save: (cost: WishCost) => Promise<void>
}>()

const { formatEstimate } = useCostConversion()
const estimatedCostText = computed(() =>
  hasCost(props.cost) ? formatEstimate(props.cost) : undefined
)

const toInputText = (cost: WishCost) =>
  hasCost(cost) ? formatCost(cost.costInMinorUnits, cost.costCurrency) : ''

const typedCostText = ref(toInputText(props.cost))
const typedCostCurrency = ref(props.cost.costCurrency)
const isTypedCostRejected = ref(false)

const showCost = (cost: WishCost) => {
  typedCostText.value = toInputText(cost)
  typedCostCurrency.value = cost.costCurrency
  isTypedCostRejected.value = false
}

const readTypedCost = (): WishCost | undefined =>
  typedCostText.value.trim()
    ? parseTypedCostIfValid(typedCostText.value, typedCostCurrency.value)
    : { costInMinorUnits: null, costCurrency: typedCostCurrency.value }

const saveChanges = async () => {
  const snapshot = typedCostText.value
  const cost = readTypedCost()

  if (!cost) return

  typedCostCurrency.value = cost.costCurrency

  const isAlreadySaved =
    cost.costInMinorUnits === props.cost.costInMinorUnits &&
    cost.costCurrency === props.cost.costCurrency

  if (isAlreadySaved) return

  try {
    await props.save(cost)
  } catch {
    if (!isEditing() && typedCostText.value === snapshot) showCost(props.cost)
  }
}

const {
  saveNow,
  saveAfterTyping,
  startEditing,
  finishEditing,
  discardTyping,
  isEditing,
  hasUnsavedTyping
} = useDebouncedSaveQueue(saveChanges)

watch(
  () => [props.cost.costInMinorUnits, props.cost.costCurrency] as const,
  (_, [costInMinorUnits, costCurrency]) => {
    const isShowingPreviousCost =
      !hasUnsavedTyping() &&
      typedCostText.value === toInputText({ costInMinorUnits, costCurrency })
    if (isShowingPreviousCost) showCost(props.cost)
  }
)

const saveCostWhileTyping = () => {
  isTypedCostRejected.value = false
  saveAfterTyping()
}

const formatAndSaveCost = () => {
  const typedCost = readTypedCost()
  if (typedCost) showCost(typedCost)
  else isTypedCostRejected.value = true
  finishEditing()
}

const saveTypedCostCurrency = (costCurrency: Currency) => {
  const typedCost = readTypedCost()
  typedCostCurrency.value = costCurrency
  if (typedCost)
    typedCostText.value = toInputText({ ...typedCost, costCurrency })
  saveNow()
}

const discardTypedCost = (event: KeyboardEvent) => {
  discardTyping()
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
      <UInput
        v-model="typedCostText"
        inputmode="decimal"
        :aria-label="label"
        :aria-invalid="isTypedCostRejected"
        variant="none"
        class="w-full min-w-0"
        :ui="{ base: 'px-3 py-2.5 text-default' }"
        @focus="startEditing"
        @input="saveCostWhileTyping"
        @blur="formatAndSaveCost"
        @keydown.enter="($event.target as HTMLInputElement).blur()"
        @keydown.escape="discardTypedCost"
      />
      <USelect
        :model-value="typedCostCurrency"
        :items="currencyOptions"
        :aria-label="`Currency of ${label}`"
        variant="none"
        size="sm"
        class="me-1 w-14 shrink-0"
        @update:model-value="saveTypedCostCurrency"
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
