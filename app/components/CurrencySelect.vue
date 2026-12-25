<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

const { displayCurrency, setDisplayCurrency } = useDisplayCurrency()

const items = computed((): DropdownMenuItem[] =>
  currencies.map(currency => ({
    label: currencySymbols[currency],
    type: 'checkbox',
    checked: currency === displayCurrency.value,
    onSelect: () => setDisplayCurrency(currency)
  }))
)

const symbol = computed(() => currencySymbols[displayCurrency.value])
</script>

<template>
  <UDropdownMenu :items="items" :content="{ align: 'end' }">
    <UButton
      :label="symbol"
      :aria-label="`Display currency: ${symbol}`"
      trailing-icon="i-lucide-chevron-down"
      color="neutral"
      variant="ghost"
    />
  </UDropdownMenu>
</template>
