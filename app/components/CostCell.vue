<script setup lang="ts">
import type { WishCost } from '#shared/types/wish'
import type { Currency } from '#shared/utils/cost'

const props = defineProps<{
  cost: WishCost
  label: string
  save: (cost: WishCost) => Promise<void>
}>()

const { formatConverted } = useConvertedCost()
const converted = computed(() => formatConverted(props.cost))

const asText = ({ costMinor, costCurrency }: WishCost) =>
  costMinor === null ? '' : formatCost(costMinor, costCurrency)

const savedCost = (): WishCost => ({
  costMinor: props.cost.costMinor,
  costCurrency: props.cost.costCurrency
})

let lastSubmitted = savedCost()
const draftText = ref(asText(lastSubmitted))
const draftCurrency = ref(lastSubmitted.costCurrency)
const invalid = ref(false)

const showLastSubmitted = () => {
  draftText.value = asText(lastSubmitted)
  draftCurrency.value = lastSubmitted.costCurrency
  invalid.value = false
}

// Saves run one at a time, so the last one typed is the one that stays.
let saving = Promise.resolve()
let pendingSaves = 0

const adoptSavedCost = () => {
  // While saves are queued, the saved Cost is older than what was typed.
  if (pendingSaves) return

  const isUnedited = draftText.value === asText(lastSubmitted)
  lastSubmitted = savedCost()
  if (isUnedited) showLastSubmitted()
}

watch(() => [props.cost.costMinor, props.cost.costCurrency], adoptSavedCost)

const submit = (cost: WishCost) => {
  const isUnchanged =
    cost.costMinor === lastSubmitted.costMinor &&
    cost.costCurrency === lastSubmitted.costCurrency
  lastSubmitted = cost
  showLastSubmitted()
  if (isUnchanged) return

  pendingSaves++
  saving = saving.then(async () => {
    try {
      await props.save(cost)
    } catch {
      // The caller has already told the owner.
    } finally {
      await nextTick()
      pendingSaves--
      adoptSavedCost()
    }
  })
}

const saveText = () => {
  if (!draftText.value.trim())
    return submit({ costMinor: null, costCurrency: draftCurrency.value })

  const cost = parseCost(draftText.value, draftCurrency.value)
  if (cost) submit(cost)
  else invalid.value = true
}

const saveCurrency = (costCurrency: Currency) => {
  const rejectedText = invalid.value ? draftText.value : undefined
  submit({ costMinor: lastSubmitted.costMinor, costCurrency })
  if (rejectedText === undefined) return

  draftText.value = rejectedText
  invalid.value = true
}

const discardChanges = (event: KeyboardEvent) => {
  showLastSubmitted()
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
    <p v-if="converted" class="px-3 pb-2 text-sm whitespace-normal text-muted">
      ({{ converted }})
    </p>
    <p
      v-if="invalid"
      role="alert"
      class="px-3 pb-2 text-xs whitespace-normal text-error"
    >
      Not saved. Enter an amount from 0 to 9,999,999.99, like 45 or $45.50.
    </p>
  </div>
</template>
