<script setup lang="ts">
import { useAuthSession } from '~/lib/auth-client'
import type { ClaimRole, ClaimStatus } from '#shared/types/claim'
import type { Wish, WishFields, WishWithClaims } from '#shared/types/wish'

const route = useRoute()
const showApiErrorToast = useApiErrorToast()
const { $api } = useNuxtApp()

const id = computed(() => String(route.params.id))
const tableSnowName = computed(() => `wish-table-${id.value}`)
const {
  data: list,
  pending,
  error,
  refresh
} = await useApi(() => `/api/lists/${id.value}`)
const { data: session } = await useAuthSession()
const { data: eligibleClaimers } = await useApi(
  () => `/api/lists/${id.value}/people`
)

const selectedYear = useSelectedChristmasYear()
onMounted(async () => {
  if (!list.value || list.value.year === selectedYear.value) return

  await navigateTo(
    { path: route.path, query: { ...route.query, year: list.value.year } },
    { replace: true }
  )
})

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
    showApiErrorToast({ title: 'Could not save that change', error })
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
    showApiErrorToast({ title: 'Could not add that wish', error })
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
    showApiErrorToast({ title: errorTitle, error })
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

      <!-- Saving an edit refetches the list, so only the first load hides it. -->
      <ApiState
        :loading="pending && !list"
        :error
        error-title="Could not open this list"
      >
        <template v-if="list">
          <h1 class="text-2xl font-semibold text-highlighted">
            {{ list.ownerName }}
          </h1>

          <!-- UTable has no single root element, so the div holds the snow. -->
          <div v-if="list.mine" v-snow-surface="tableSnowName">
            <OwnerWishTable
              :wishes="list.wishes"
              :edit="editWish"
              :add="addWish"
            />
          </div>
          <ClaimsTable
            v-else
            :snow-name="tableSnowName"
            :wishes="list.wishes"
            :people="eligibleClaimers ?? []"
            :viewer-id="session?.user.id"
            :add-claimer="addClaimer"
            :remove-claimer="removeClaimer"
            :set-status="setStatus"
            :claim-for-me="claimForMe"
          />
        </template>
      </ApiState>
    </UContainer>
  </UMain>
</template>
