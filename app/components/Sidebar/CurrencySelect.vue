<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

defineProps<{ collapsed: boolean }>()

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
  <UDropdownMenu :items="items" :content="{ align: 'start' }">
    <UButton
      :label="collapsed ? undefined : `Show costs in ${symbol}`"
      :aria-label="`Display currency: ${symbol}`"
      icon="i-lucide-coins"
      :trailing-icon="collapsed ? undefined : 'i-lucide-chevron-down'"
      color="neutral"
      variant="outline"
      :square="collapsed"
      :block="!collapsed"
      :ui="{ trailingIcon: 'ms-auto' }"
    />
  </UDropdownMenu>
</template>
