<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

defineProps<{ collapsed: boolean }>()

const route = useRoute()
const selectedYear = useSelectedChristmasYear()
const { data: years, pending: yearsPending } = useApi('/api/years', {
  default: () => []
})

// A list belongs to one year, so choosing a year there goes back to all lists.
const selectYear = (year: number) =>
  navigateTo({
    path: route.path.startsWith('/lists/') ? '/' : route.path,
    query: { year }
  })

const items = computed((): DropdownMenuItem[] =>
  years.value.map(year => ({
    label: String(year),
    type: 'checkbox',
    checked: year === selectedYear.value,
    onSelect: () => void selectYear(year)
  }))
)
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'start' }"
    :loading="yearsPending"
  >
    <UButton
      :label="collapsed ? undefined : String(selectedYear)"
      :aria-label="`Christmas year: ${selectedYear}`"
      icon="i-lucide-calendar"
      :trailing-icon="collapsed ? undefined : 'i-lucide-chevron-down'"
      color="neutral"
      variant="outline"
      :square="collapsed"
      :block="!collapsed"
      :ui="{ trailingIcon: 'ms-auto' }"
    />
  </UDropdownMenu>
</template>
