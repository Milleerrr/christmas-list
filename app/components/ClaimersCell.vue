<script setup lang="ts">
import type { UserSummary } from '#shared/types/user'

const props = defineProps<{
  value: UserSummary[]
  people: UserSummary[]
  label: string
  add: (userId: string) => Promise<unknown>
  remove: (userId: string) => Promise<unknown>
}>()

const selectedClaimers = ref(props.value)

watch(
  () => props.value,
  value => {
    selectedClaimers.value = value
  }
)

const isSelected = (userId: string) =>
  selectedClaimers.value.some(person => person.id === userId)

const claimerGroups = computed(() => [
  {
    id: 'people',
    items: props.people.map(person => ({
      id: person.id,
      label: person.name,
      avatar: { src: person.image ?? undefined, alt: person.name },
      onSelect: () =>
        isSelected(person.id) ? removeClaimer(person.id) : addClaimer(person)
    }))
  }
])

const selectedClaimerItems = computed(() =>
  claimerGroups.value[0]!.items.filter(item => isSelected(item.id))
)

const addClaimer = async (person: UserSummary) => {
  selectedClaimers.value = [...selectedClaimers.value, person]

  try {
    await props.add(person.id)
  } catch {
    selectedClaimers.value = props.value
  }
}

const removeClaimer = async (userId: string) => {
  selectedClaimers.value = selectedClaimers.value.filter(
    person => person.id !== userId
  )

  try {
    await props.remove(userId)
  } catch {
    selectedClaimers.value = props.value
  }
}
</script>

<template>
  <UPopover :content="{ align: 'start' }">
    <div
      role="button"
      tabindex="0"
      :aria-label="label"
      class="-mx-2 flex min-h-8 w-[calc(100%+1rem)] min-w-0 cursor-pointer flex-wrap items-center gap-1 rounded-md px-2 py-1 hover:bg-elevated/50 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <UBadge
        v-for="person in selectedClaimers"
        :key="person.id"
        color="neutral"
        variant="subtle"
        :label="person.name"
        class="max-w-full"
      >
        <template #leading>
          <UAvatar
            :src="person.image ?? undefined"
            :alt="person.name"
            size="3xs"
          />
        </template>
        <template #trailing>
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="link"
            size="xs"
            class="-me-1 p-0"
            :aria-label="`Remove ${person.name} from ${label}`"
            @pointerdown.stop
            @keydown.stop
            @click.stop="removeClaimer(person.id)"
          />
        </template>
      </UBadge>
    </div>

    <template #content>
      <UCommandPalette
        :model-value="selectedClaimerItems"
        :groups="claimerGroups"
        multiple
        by="id"
        placeholder="Search people"
        class="h-auto max-h-80 w-64"
      />
    </template>
  </UPopover>
</template>
