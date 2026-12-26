<script setup lang="ts">
const { isSnowOn } = useSnowfall()
</script>

<template>
  <UDashboardGroup unit="rem" class="isolate">
    <Sidebar />

    <UDashboardPanel :ui="{ body: 'p-0 sm:p-0' }">
      <template #header>
        <UDashboardNavbar
          title="Christmas lists"
          class="bg-default lg:hidden"
        />
      </template>

      <template #body>
        <slot />
      </template>
    </UDashboardPanel>

    <SnowCanvas v-if="isSnowOn" />
  </UDashboardGroup>
</template>
