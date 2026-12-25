<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'
import type { Currency } from '#shared/utils/cost'

// Vue can't derive props from the row type, so they are spelled out.
const props = defineProps<{
  costMinor: number | null
  costCurrency: Currency
  label: string
  save: (cost: WishCost) => Promise<void>
}>()

const convertedText = useConvertedCost()

const asText = ({ costMinor, costCurrency }: WishCost) =>
  costMinor === null ? '' : formatCost(costMinor, costCurrency)

/** The last Cost saved or being saved. */
let latest: WishCost = {
  costMinor: props.costMinor,
  costCurrency: props.costCurrency
}
const draftText = ref(asText(latest))
const draftCurrency = ref(latest.costCurrency)
const invalid = ref(false)

const showLatest = () => {
  draftText.value = asText(latest)
  draftCurrency.value = latest.costCurrency
  invalid.value = false
}

watch(
  () => [props.costMinor, props.costCurrency] as const,
  ([costMinor, costCurrency]) => {
    const isUnedited = draftText.value === asText(latest)
    latest = { costMinor, costCurrency }
    if (isUnedited) showLatest()
  }
)

// Saves run one at a time, so the last one typed is the one that stays.
let saving = Promise.resolve()

const saveCost = (cost: WishCost) => {
  const isUnchanged =
    cost.costMinor === latest.costMinor &&
    cost.costCurrency === latest.costCurrency
  latest = cost
  showLatest()
  if (isUnchanged) return

  saving = saving.then(async () => {
    try {
      await props.save(cost)
    } catch {
      latest = {
        costMinor: props.costMinor,
        costCurrency: props.costCurrency
      }
      showLatest()
    }
  })
}

const saveText = () => {
  if (!draftText.value.trim())
    return saveCost({ costMinor: null, costCurrency: draftCurrency.value })

  const cost = parseCost(draftText.value, draftCurrency.value)
  if (cost) saveCost(cost)
  else invalid.value = true
}

const saveCurrency = (costCurrency: Currency) =>
  saveCost({ costMinor: latest.costMinor, costCurrency })

const discardChanges = (event: KeyboardEvent) => {
  showLatest()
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
        v-model="draftText"
        type="text"
        inputmode="decimal"
        :aria-label="label"
        :aria-invalid="invalid"
        class="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm text-default outline-none"
        @input="invalid = false"
        @blur="saveText"
        @keydown.enter="($event.target as HTMLInputElement).blur()"
        @keydown.escape="discardChanges"
      />
      <USelect
        :model-value="draftCurrency"
        :items="currencyOptions"
        :aria-label="`Currency of ${label}`"
        variant="none"
        size="sm"
        class="me-1 w-14 shrink-0"
        @update:model-value="saveCurrency"
      />
    </div>
    <p
      v-if="costMinor !== null && convertedText(costMinor, costCurrency)"
      class="px-3 pb-2 text-sm whitespace-normal text-muted"
    >
      {{ convertedText(costMinor, costCurrency) }}
    </p>
    <p
      v-if="invalid"
      role="alert"
      class="px-3 pb-2 text-xs whitespace-normal text-error"
    >
      Not saved. Enter an amount of 0 or more, like 45 or $45.50.
    </p>
  </div>
</template>
