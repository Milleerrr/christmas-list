<script setup lang="ts">
const showApiErrorToast = useApiErrorToast()
const { $api } = useNuxtApp()

const year = useSelectedChristmasYear()
const {
  data: listSummaries,
  pending: listsPending,
  status: listsStatus,
  error: listsError,
  refresh: refreshLists
} = await useApi('/api/lists', { query: { year } })
const areListsLoaded = computed(() => listsStatus.value === 'success')

const myList = computed(() =>
  listSummaries.value?.find(listSummary => listSummary.mine)
)

const initials = (name: string) => {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]!.toUpperCase())
    .join('')
}
const cardPicture = (url: string) => url.replace(/=s\d+-c$/, '=s512-c')

const failedOwnerImageListIds = ref(new Set<string>())
const pictureFailed = (listId: string) =>
  (failedOwnerImageListIds.value = new Set(failedOwnerImageListIds.value).add(
    listId
  ))

const skippedYears = ref<number[]>([])
const showCreateListAction = computed(
  () =>
    areListsLoaded.value &&
    !myList.value &&
    !skippedYears.value.includes(year.value)
)
const dismissCreateListAction = () =>
  (skippedYears.value = [...skippedYears.value, year.value])

const creating = ref(false)

async function createList() {
  creating.value = true
  try {
    await $api('/api/lists', { method: 'POST', query: { year: year.value } })
    await refreshLists()
  } catch (error) {
    showApiErrorToast({ title: 'Could not create your list', error })
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <UMain>
    <UContainer class="py-10">
      <PageHeader title="Christmas lists" />
    </UContainer>

    <UContainer class="flex flex-col gap-6 pb-10">
      <div
        v-if="showCreateListAction"
        v-snow-surface="`make-list-alert-${year}`"
        class="rounded-lg bg-default"
      >
        <UAlert
          title="Make your list"
          :description="`You have no list for ${year} yet. Make one so people know what you would like, or skip it and just shop for others.`"
          icon="i-lucide-gift"
          color="primary"
          variant="subtle"
          :actions="[
            { label: 'Create my list', loading: creating, onClick: createList },
            {
              label: 'Skip',
              color: 'neutral',
              variant: 'ghost',
              onClick: dismissCreateListAction
            }
          ]"
        />
      </div>

      <ApiState
        :loading="listsPending"
        :error="listsError"
        error-title="Could not load the lists"
      >
        <p v-if="listSummaries?.length === 0" class="text-muted">
          Nobody has a list for {{ year }} yet.
        </p>

        <ul v-else class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          <li v-for="listSummary in listSummaries" :key="listSummary.id">
            <NuxtLink
              :to="{ path: `/lists/${listSummary.id}`, query: { year } }"
              class="block rounded-lg bg-default focus-visible:outline-2 focus-visible:outline-primary"
            >
              <UCard
                v-snow-surface="`list-card-${listSummary.id}`"
                class="overflow-hidden transition-colors hover:bg-elevated/50"
                :ui="{ body: 'p-0 sm:p-0' }"
              >
                <div class="relative">
                  <img
                    v-if="
                      listSummary.ownerImage &&
                      !failedOwnerImageListIds.has(listSummary.id)
                    "
                    :src="cardPicture(listSummary.ownerImage)"
                    alt=""
                    class="aspect-4/3 w-full object-cover"
                    @error="pictureFailed(listSummary.id)"
                  />
                  <div
                    v-else
                    aria-hidden="true"
                    class="flex aspect-4/3 w-full items-center justify-center bg-primary/10 text-5xl font-semibold text-primary"
                  >
                    {{ initials(listSummary.ownerName) }}
                  </div>
                  <UBadge
                    v-if="listSummary.mine"
                    label="Mine"
                    color="primary"
                    variant="solid"
                    class="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 shadow-sm ring-2 ring-(--ui-bg)"
                  />
                </div>
                <div class="px-4 pt-6 pb-4 text-center">
                  <h2 class="truncate text-lg font-semibold text-highlighted">
                    {{ listSummary.ownerName }}
                  </h2>
                  <p class="text-sm text-muted">
                    {{
                      listSummary.wishCount === 1
                        ? '1 wish'
                        : `${listSummary.wishCount} wishes`
                    }}
                  </p>
                </div>
              </UCard>
            </NuxtLink>
          </li>
        </ul>
      </ApiState>
    </UContainer>
  </UMain>
</template>
