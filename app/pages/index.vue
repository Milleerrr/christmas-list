<script setup lang="ts">
import { authClient, clearAuthSession } from '~/lib/auth-client'
import {
  christmasYearSchema,
  currentChristmasYear
} from '#shared/utils/christmas-year'

const route = useRoute()
const toast = useToast()

const { data: viewer } = await useFetch('/api/viewer')

const currentYear = useState('current-christmas-year', () =>
  currentChristmasYear()
)

const year = computed<number>({
  get: () => {
    const parsed = christmasYearSchema.safeParse(route.query.year)
    return parsed.success ? parsed.data : currentYear.value
  },
  set: value => {
    void navigateTo({ query: { ...route.query, year: value } })
  }
})

const { data: years, refresh: refreshYears } = await useFetch('/api/years')
const {
  data: listSummaries,
  status: listsStatus,
  refresh: refreshLists
} = await useFetch('/api/lists', { query: { year } })
const areListsLoaded = computed(() => listsStatus.value === 'success')

const yearItems = computed(() => {
  const offered = new Set([...(years.value ?? []), year.value])
  return [...offered]
    .sort((a, b) => a - b)
    .map(value => ({ label: String(value), value }))
})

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
    await $fetch('/api/lists', { method: 'POST', body: { year: year.value } })
    await Promise.all([refreshLists(), refreshYears()])
  } catch (error) {
    toast.add({
      title: 'Could not create your list',
      description:
        (error as { data?: { message?: string } }).data?.message ??
        'Please try again',
      color: 'error'
    })
  } finally {
    creating.value = false
  }
}

async function signOut() {
  await authClient.signOut()
  clearAuthSession()
  await navigateTo('/login')
}
</script>

<template>
  <UMain>
    <UContainer class="flex items-center justify-between gap-4 py-10">
      <div class="flex items-center gap-4">
        <h1 class="text-2xl font-semibold text-highlighted">Christmas lists</h1>
        <USelect
          v-model="year"
          :items="yearItems"
          aria-label="Christmas year"
          class="w-28"
        />
      </div>
      <div class="flex items-center gap-3">
        <template v-if="viewer">
          <span class="text-muted">{{ viewer.name }}</span>
          <UAvatar :src="viewer.image ?? undefined" :alt="viewer.name" />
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

    <UContainer class="flex flex-col gap-6 pb-10">
      <UAlert
        v-if="showCreateListAction"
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

      <UAlert
        v-if="listsStatus === 'error'"
        title="Could not load the lists"
        description="Please reload the page."
        icon="i-lucide-circle-alert"
        color="error"
        variant="subtle"
      />

      <p v-else-if="!areListsLoaded" class="text-muted">Loading…</p>

      <p v-else-if="listSummaries?.length === 0" class="text-muted">
        Nobody has a list for {{ year }} yet.
      </p>

      <ul v-else class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        <li v-for="listSummary in listSummaries" :key="listSummary.id">
          <NuxtLink
            :to="`/lists/${listSummary.id}`"
            class="block rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
          >
            <UCard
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
    </UContainer>
  </UMain>
</template>
