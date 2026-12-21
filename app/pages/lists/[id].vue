<script setup lang="ts">
import { useAuthSession } from '~/lib/auth-client'
import type { ClaimRole, ClaimStatus } from '#shared/types/claim'
import type { Wish, WishFields, WishWithClaims } from '#shared/types/wish'

const route = useRoute()
const toast = useToast()
const { $api } = useNuxtApp()

const id = computed(() => String(route.params.id))
const {
  data: list,
  status,
  refresh
} = await useApi(() => `/api/lists/${id.value}`)
const { data: session } = await useAuthSession()
const { data: eligibleClaimers } = await useApi(
  () => `/api/lists/${id.value}/people`
)

const getApiErrorMessage = (error: unknown) => {
  return (
    (error as { data?: { message?: string } }).data?.message ??
    'Please try again'
  )
}

const editWish = async ({
  wish,
  changes
}: {
  wish: Wish
  changes: Partial<WishFields>
}): Promise<Wish> => {
  try {
    const saved = await $api(`/api/wishes/${wish.id}`, {
      method: 'PATCH',
      body: changes
    })
    await refresh()
    return saved
  } catch (error) {
    toast.add({
      title: 'Could not save that change',
      description: getApiErrorMessage(error),
      color: 'error'
    })
    throw error
  }
}

const addWish = async (item: string) => {
  try {
    await $api(`/api/lists/${id.value}/wishes`, {
      method: 'POST',
      body: { item }
    })
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Could not add that wish',
      description: getApiErrorMessage(error),
      color: 'error'
    })
    throw error
  }
}

const submitClaimUpdateAndRefreshList = async ({
  errorTitle,
  request
}: {
  errorTitle: string
  request: () => Promise<unknown>
}): Promise<void> => {
  try {
    await request()
    await refresh()
  } catch (error) {
    toast.add({
      title: errorTitle,
      description: getApiErrorMessage(error),
      color: 'error'
    })
    throw error
  }
}

const addClaimer = ({
  wish,
  role,
  userId
}: {
  wish: WishWithClaims
  role: ClaimRole
  userId: string
}) =>
  submitClaimUpdateAndRefreshList({
    errorTitle: 'Could not add that claimer',
    request: () =>
      $api(`/api/wishes/${wish.id}/claimers/${role}/${userId}`, {
        method: 'POST'
      })
  })

const removeClaimer = ({
  wish,
  role,
  userId
}: {
  wish: WishWithClaims
  role: ClaimRole
  userId: string
}) =>
  submitClaimUpdateAndRefreshList({
    errorTitle: 'Could not remove that claimer',
    request: () =>
      $api(`/api/wishes/${wish.id}/claimers/${role}/${userId}`, {
        method: 'DELETE'
      })
  })

const setStatus = async ({
  wish,
  status
}: {
  wish: WishWithClaims
  status: ClaimStatus | null
}) => {
  await submitClaimUpdateAndRefreshList({
    errorTitle: 'Could not change the status',
    request: () =>
      $api(`/api/wishes/${wish.id}/status`, {
        method: 'PATCH',
        body: { status }
      })
  })
  return status
}

const claimForMe = ({
  wishIds,
  role
}: {
  wishIds: string[]
  role: ClaimRole
}) =>
  submitClaimUpdateAndRefreshList({
    errorTitle: 'Could not claim those wishes',
    request: () =>
      $api('/api/claims', { method: 'POST', body: { wishIds, role } })
  })
</script>

<template>
  <UMain>
    <UContainer class="flex flex-col gap-6 py-10">
      <div class="flex items-center">
        <UButton
          :to="{ path: '/', query: list ? { year: list.year } : undefined }"
          label="All lists"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="link"
          class="px-0"
        />
        <AppearanceActions class="ms-auto" />
      </div>

      <UAlert
        v-if="status === 'error'"
        title="Could not open this list"
        description="It may not exist. Go back to all lists and try again."
        icon="i-lucide-circle-alert"
        color="error"
        variant="subtle"
      />

      <p v-else-if="!list" class="text-muted">Loading…</p>

      <template v-else>
        <h1 class="text-2xl font-semibold text-highlighted">
          {{ list.ownerName }}
        </h1>

        <OwnerWishTable
          v-if="list.mine"
          :wishes="list.wishes"
          :edit="editWish"
          :add="addWish"
        />
        <ClaimsTable
          v-else
          :wishes="list.wishes"
          :people="eligibleClaimers ?? []"
          :viewer-id="session?.user.id"
          :add-claimer="addClaimer"
          :remove-claimer="removeClaimer"
          :set-status="setStatus"
          :claim-for-me="claimForMe"
        />
      </template>
    </UContainer>
  </UMain>
</template>
