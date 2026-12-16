<script setup lang="ts">
import { authClient, clearAuthSession } from '~/lib/auth-client'

defineProps<{ collapsed: boolean }>()

const { data: viewer } = await useFetch('/api/viewer')

const signOut = async () => {
  await authClient.signOut()
  clearAuthSession()
  await navigateTo('/login')
}
</script>

<template>
  <div class="flex w-full flex-col gap-1">
    <UUser
      v-if="viewer"
      :name="collapsed ? undefined : viewer.name"
      :avatar="{ src: viewer.image ?? undefined, alt: viewer.name }"
      class="min-w-0"
    />

    <UButton
      :label="collapsed ? undefined : 'Sign out'"
      aria-label="Sign out"
      icon="i-lucide-log-out"
      color="neutral"
      variant="ghost"
      :square="collapsed"
      :block="!collapsed"
      :class="{ 'justify-start': !collapsed }"
      @click="signOut"
    />
  </div>
</template>
