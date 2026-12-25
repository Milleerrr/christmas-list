<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const year = useSelectedChristmasYear()

const items = computed((): NavigationMenuItem[] => [
  {
    label: 'Lists',
    icon: 'i-lucide-list',
    to: { path: '/', query: { year: year.value } }
  },
  {
    label: "You're getting",
    icon: 'i-lucide-gift',
    to: { path: '/claims', query: { year: year.value } }
  }
])
</script>

<template>
  <UDashboardSidebar
    id="sidebar"
    collapsible
    resizable
    :default-size="16"
    :min-size="12"
    :max-size="18"
    :collapsed-size="4"
    :ui="{ footer: 'border-t border-default' }"
  >
    <template #header="{ collapsed }">
      <span v-if="!collapsed" class="font-semibold text-highlighted">
        Christmas lists
      </span>
      <UDashboardSidebarCollapse :class="{ 'ms-auto': !collapsed }" />
    </template>

    <template #default="{ collapsed }">
      <SidebarYearSelect :collapsed />
      <SidebarCurrencySelect :collapsed />
      <UNavigationMenu
        :items="items"
        :collapsed
        orientation="vertical"
        highlight
      />
    </template>

    <template #footer="{ collapsed }">
      <SidebarUser :collapsed />
    </template>
  </UDashboardSidebar>
</template>
