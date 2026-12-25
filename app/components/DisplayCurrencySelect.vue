<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

const { displayCurrency, setDisplayCurrency } = useDisplayCurrency()

const currencyMenuItems = computed((): DropdownMenuItem[] =>
  currencies.map(currency => ({
    label: currencySymbols[currency],
    type: 'checkbox',
    checked: currency === displayCurrency.value,
    onSelect: () => setDisplayCurrency(currency)
  }))
)

const displayCurrencySymbol = computed(
  () => currencySymbols[displayCurrency.value]
)
</script>

<template>
  <UDropdownMenu :items="currencyMenuItems" :content="{ align: 'end' }">
    <UButton
      :label="displayCurrencySymbol"
      :aria-label="`Display currency: ${displayCurrencySymbol}`"
      trailing-icon="i-lucide-chevron-down"
      color="neutral"
      variant="ghost"
    />
  </UDropdownMenu>
</template>
