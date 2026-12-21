<script setup lang="ts">
import type { NuxtError } from '#app'
import { clearAuthSession } from '~/lib/auth-client'

const { error } = defineProps<{ error: NuxtError }>()

const route = useRoute()

const isSignedOut = computed(() => error.status === 401)

const signInAgain = async () => {
  clearAuthSession()
  await clearError({
    redirect: `/login?redirect=${encodeURIComponent(route.fullPath)}`
  })
}
</script>

<template>
  <UMain>
    <UContainer
      v-if="isSignedOut"
      class="flex min-h-screen flex-col items-center justify-center gap-6 py-10 text-center"
    >
      <img
        src="https://media.giphy.com/media/njYrp176NQsHS/giphy.gif"
        alt="Gandalf raising his staff and sword: you shall not pass"
        class="w-full max-w-md rounded-lg"
      />
      <div class="flex flex-col gap-2">
        <h1 class="text-2xl font-semibold text-highlighted">
          You shall not pass… yet
        </h1>
        <p class="text-muted">
          Your session has ended. Sign in again to get back to the lists.
        </p>
      </div>
      <UButton
        label="Sign in"
        icon="i-lucide-log-in"
        size="lg"
        @click="signInAgain"
      />
    </UContainer>

    <UContainer v-else class="flex flex-col gap-6 py-10">
      <UAlert
        :title="error.status ? `Error ${error.status}` : 'Error'"
        :description="error.message"
        icon="i-lucide-circle-alert"
        color="error"
        variant="subtle"
      />
      <UButton
        label="Go back home"
        icon="i-lucide-home"
        to="/"
        class="self-start"
      />
    </UContainer>
  </UMain>
</template>
