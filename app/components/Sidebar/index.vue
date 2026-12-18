<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const items: NavigationMenuItem[] = [
  {
    label: 'Lists',
    icon: 'i-lucide-list',
    to: '/'
  }
]
</script>

<template>
  <UDashboardSidebar
    id="sidebar"
    collapsible
    resizable
    :default-size="16"
    :min-size="12"
    :max-size="24"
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
      <UNavigationMenu
        :items="items"
        :collapsed="collapsed"
        orientation="vertical"
        highlight
      />
    </template>

    <template #footer="{ collapsed }">
      <SidebarUser :collapsed="collapsed" />
    </template>
  </UDashboardSidebar>
</template>
