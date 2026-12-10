<script setup lang="ts">
import { authClient, clearAuthSession } from '~/lib/auth-client'
import { christmasYearSchema, CURRENT_CHRISTMAS_YEAR } from '#shared/utils/christmas-year'

const route = useRoute()
const toast = useToast()

const { data: viewer } = await useFetch('/api/viewer')

// The selected Christmas year lives in the URL, so a reload or a shared link keeps it.
const year = computed<number>({
  get: () => {
    const parsed = christmasYearSchema.safeParse(route.query.year)
    return parsed.success ? parsed.data : CURRENT_CHRISTMAS_YEAR
  },
  set: (value) => {
    void navigateTo({ query: { ...route.query, year: value } })
  }
})

const { data: years, refresh: refreshYears } = await useFetch('/api/years')
const { data: people, refresh: refreshPeople } = await useFetch('/api/lists', { query: { year } })

const yearItems = computed(() => {
  const offered = new Set([...(years.value ?? []), year.value])
  return [...offered].sort((a, b) => a - b).map(value => ({ label: String(value), value }))
})

const mine = computed(() => people.value?.find(person => person.mine))

// Skipping the invitation lasts for this visit, per year.
const skippedYears = useState<number[]>('skipped-list-invitations', () => [])
const inviting = computed(() => people.value && !mine.value && !skippedYears.value.includes(year.value))

function skipInvitation() {
  skippedYears.value = [...skippedYears.value, year.value]
}

const creating = ref(false)

async function createList() {
  creating.value = true
  try {
    await $fetch('/api/lists', { method: 'POST', body: { year: year.value } })
    await Promise.all([refreshPeople(), refreshYears()])
  } catch (error) {
    toast.add({
      title: 'Could not create your list',
      description: (error as { data?: { message?: string } }).data?.message ?? 'Please try again',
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
        <h1 class="text-2xl font-semibold text-highlighted">
          Christmas lists
        </h1>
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

    <UContainer class="flex flex-col gap-6 pb-10">
      <UAlert
        v-if="inviting"
        title="Make your list"
        :description="`You have no list for ${year} yet. Make one so people know what you would like, or skip it and just shop for others.`"
        icon="i-lucide-gift"
        color="primary"
        variant="subtle"
        :actions="[
          { label: 'Create my list', loading: creating, onClick: createList },
          { label: 'Skip', color: 'neutral', variant: 'ghost', onClick: skipInvitation }
        ]"
      />

      <p
        v-if="people && people.length === 0"
        class="text-muted"
      >
        Nobody has a list for {{ year }} yet.
      </p>

      <ul
        v-else
        class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li
          v-for="person in people"
          :key="person.id"
        >
          <UCard>
            <h2 class="text-lg font-semibold text-highlighted">
              {{ person.ownerName }}
            </h2>
            <p
              v-if="person.mine"
              class="text-sm text-muted"
            >
              {{ person.wishCount === 1 ? '1 wish' : `${person.wishCount} wishes` }}
            </p>
          </UCard>
        </li>
      </ul>
    </UContainer>
  </UMain>
</template>
