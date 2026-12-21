<script setup lang="ts">
import { authClient, useAuthSession, clearAuthSession } from '~/lib/auth-client'

defineProps<{ collapsed: boolean }>()

const { data: session } = await useAuthSession()

const signOut = async () => {
  await authClient.signOut()
  clearAuthSession()
  await navigateTo('/login')
}
</script>

<template>
  <div class="flex w-full flex-col gap-2">
    <UUser
      v-if="session"
      :name="collapsed ? undefined : session.user.name"
      :avatar="{ src: session.user.image ?? undefined, alt: session.user.name }"
      class="min-w-0"
    />

    <UButton
      :label="collapsed ? undefined : 'Sign out'"
      aria-label="Sign out"
      icon="i-lucide-log-out"
      :square="collapsed"
      :block="!collapsed"
      :class="{ 'justify-start': !collapsed }"
      @click="signOut"
    />
  </div>
</template>
