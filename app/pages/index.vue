<script setup lang="ts">
import { authClient, clearAuthSession } from '~/lib/auth-client'
import { christmasYearQuerySchema, currentChristmasYear } from '#shared/utils/christmas-year'

const route = useRoute()
const toast = useToast()

const { data: viewer } = await useFetch('/api/viewer')

const currentYear = useState('current-christmas-year', () => currentChristmasYear())

const year = computed<number>({
  get: () => {
    const parsed = christmasYearQuerySchema.safeParse(route.query.year)
    return parsed.success ? parsed.data : currentYear.value
  },
  set: (value) => {
    void navigateTo({ query: { ...route.query, year: value } })
  }
})

const { data: years, refresh: refreshYears } = await useFetch('/api/years')
const { data: people, status: peopleStatus, refresh: refreshPeople } = await useFetch('/api/lists', { query: { year } })
const loaded = computed(() => peopleStatus.value === 'success')

const yearItems = computed(() => {
  const offered = new Set([...(years.value ?? []), year.value])
  return [...offered].sort((a, b) => a - b).map(value => ({ label: String(value), value }))
})

const mine = computed(() => people.value?.find(person => person.mine))

const skippedYears = ref<number[]>([])
const inviting = computed(() => loaded.value && !mine.value && !skippedYears.value.includes(year.value))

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

      <UAlert
        v-if="peopleStatus === 'error'"
        title="Could not load the lists"
        description="Please reload the page."
        icon="i-lucide-circle-alert"
        color="error"
        variant="subtle"
      />

      <p
        v-else-if="!loaded"
        class="text-muted"
      >
        Loading…
      </p>

      <p
        v-else-if="people?.length === 0"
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
          <NuxtLink
            :to="`/lists/${person.id}`"
            class="block rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
          >
            <UCard class="transition-colors hover:bg-elevated/50">
              <div class="flex items-center justify-between gap-2">
                <div class="flex min-w-0 items-center gap-3">
                  <UAvatar
                    :src="person.ownerImage ?? undefined"
                    :alt="person.ownerName"
                    size="lg"
                  />
                  <div class="min-w-0">
                    <h2 class="truncate text-lg font-semibold text-highlighted">
                      {{ person.ownerName }}
                    </h2>
                    <p class="text-sm text-muted">
                      {{ person.wishCount === 1 ? '1 wish' : `${person.wishCount} wishes` }}
                    </p>
                  </div>
                </div>
                <UBadge
                  v-if="person.mine"
                  label="Mine"
                  color="primary"
                  variant="subtle"
                />
              </div>
            </UCard>
          </NuxtLink>
        </li>
      </ul>
    </UContainer>
  </UMain>
</template>
