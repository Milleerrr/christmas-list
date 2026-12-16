<script setup lang="ts">
const { isSnowOn } = useSnowfall()
</script>

<template>
  <UDashboardGroup unit="rem">
    <Sidebar />

    <UDashboardPanel :ui="{ body: 'p-0 sm:p-0' }">
      <template #header>
        <UDashboardNavbar title="Christmas lists" class="lg:hidden" />
      </template>

      <template #body>
        <slot />
      </template>
    </UDashboardPanel>

    <SnowfallOverlay v-if="isSnowOn" />
  </UDashboardGroup>
</template>
