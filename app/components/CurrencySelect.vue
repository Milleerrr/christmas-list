<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

const { selectedCurrency, setSelectedCurrency } = useSelectedCurrency()

const currencyMenuItems = computed((): DropdownMenuItem[] =>
  CURRENCIES.map(currency => ({
    label: currencySymbols[currency],
    type: 'checkbox',
    checked: currency === selectedCurrency.value,
    onSelect: () => setSelectedCurrency(currency)
  }))
)

const selectedCurrencySymbol = computed(
  () => currencySymbols[selectedCurrency.value]
)
</script>

<template>
  <UDropdownMenu :items="currencyMenuItems" :content="{ align: 'end' }">
    <UButton
      :label="selectedCurrencySymbol"
      :aria-label="`Selected currency: ${selectedCurrencySymbol}`"
      trailing-icon="i-lucide-chevron-down"
      color="neutral"
      variant="ghost"
    />
  </UDropdownMenu>
</template>
