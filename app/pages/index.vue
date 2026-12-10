<script setup lang="ts">
import { authClient, clearAuthSession } from '~/lib/auth-client'

const { data: viewer } = await useFetch('/api/viewer')

async function signOut() {
  await authClient.signOut()
  clearAuthSession()
  await navigateTo('/login')
}
</script>

<template>
  <UMain>
    <UContainer class="flex items-center justify-between gap-4 py-10">
      <h1 class="text-2xl font-semibold text-highlighted">
        Christmas lists
      </h1>
      <div class="flex items-center gap-3">
        <template v-if="viewer">
          <span class="text-muted">{{ viewer.name }}</span>
          <UAvatar
            :src="viewer.image ?? undefined"
            :alt="viewer.name"
          />
        </template>
        <UButton
          label="Sign out"
          color="neutral"
          variant="outline"
          icon="i-lucide-log-out"
          @click="signOut"
        />
      </div>
    </UContainer>
  </UMain>
</template>
