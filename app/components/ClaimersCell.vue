<script setup lang="ts">
import type { UserSummary } from '#shared/types/user'

const props = defineProps<{
  value: UserSummary[]
  people: UserSummary[]
  label: string
  add: (userId: string) => Promise<unknown>
  remove: (userId: string) => Promise<unknown>
}>()

const savedClaimerIds = computed(() => props.value.map(person => person.id))
const selectedClaimerIds = ref(savedClaimerIds.value)

watch(savedClaimerIds, value => {
  selectedClaimerIds.value = value
})

const claimerOptions = computed(() =>
  props.people.map(person => ({
    label: person.name,
    value: person.id,
    avatar: { src: person.image ?? undefined, alt: person.name }
  }))
)

const selectedClaimers = computed(() =>
  selectedClaimerIds.value.flatMap(
    id =>
      props.people.find(person => person.id === id) ??
      props.value.find(person => person.id === id) ??
      []
  )
)

const updateSelectedClaimers = async (next: string[]) => {
  const previous = selectedClaimerIds.value
  selectedClaimerIds.value = next

  try {
    await Promise.all([
      ...next.filter(id => !previous.includes(id)).map(id => props.add(id)),
      ...previous.filter(id => !next.includes(id)).map(id => props.remove(id))
    ])
  } catch {
    selectedClaimerIds.value = savedClaimerIds.value
  }
}

const removeSelectedClaimer = (userId: string) =>
  updateSelectedClaimers(selectedClaimerIds.value.filter(id => id !== userId))
</script>

<template>
  <div class="flex flex-wrap items-center gap-1 px-2.5 py-1.5">
    <UBadge
      v-for="person in selectedClaimers"
      :key="person.id"
      color="neutral"
      variant="subtle"
      :label="person.name"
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
          @click="removeSelectedClaimer(person.id)"
        />
      </template>
    </UBadge>

    <USelectMenu
      :model-value="selectedClaimerIds"
      :items="claimerOptions"
      value-key="value"
      multiple
      :aria-label="label"
      :search-input="{ placeholder: 'Search people', variant: 'none' }"
      variant="none"
      trailing-icon=""
      size="xs"
      :content="{ align: 'start' }"
      :ui="{
        base: 'px-1 py-0.5 text-dimmed hover:text-default',
        content: 'w-56'
      }"
      @update:model-value="updateSelectedClaimers"
    >
      <span v-if="selectedClaimers.length" class="flex items-center">
        <UIcon name="i-lucide-plus" size="xs" />
      </span>
      <span v-else>Add</span>
    </USelectMenu>
  </div>
</template>
