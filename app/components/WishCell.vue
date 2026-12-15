<script setup lang="ts">
import type { WishFieldName } from '#shared/types/wish'
import { claimStatuses } from '#shared/utils/claims'
import { capitalize } from 'lodash-es'

const props = defineProps<{
  type: WishFieldName | 'status'
  value: string | null
  label: string
  save: (value: string | null) => Promise<string | null>
}>()
const savedValue = computed(() => props.value ?? '')
const draftValue = ref(savedValue.value)

let isSaving = false
let hasPendingSave = false

watch(savedValue, (value, previous) => {
  if (!isSaving && draftValue.value === previous) draftValue.value = value
})

const updateDraftIfUnchanged = ({
  snapshot,
  next
}: {
  snapshot: string
  next: string
}) => {
  if (draftValue.value === snapshot) {
    draftValue.value = next
  }
}

const saveChanges = async () => {
  if (isSaving) {
    hasPendingSave = true
    return
  }

  const snapshot = draftValue.value
  if (snapshot === savedValue.value) return

  isSaving = true
  try {
    const value = props.type === 'status' ? snapshot || null : snapshot
    updateDraftIfUnchanged({ snapshot, next: (await props.save(value)) ?? '' })
  } catch {
    updateDraftIfUnchanged({ snapshot, next: savedValue.value })
  } finally {
    isSaving = false
  }

  if (!hasPendingSave) return
  hasPendingSave = false

  await saveChanges()
}

const discardChanges = (event: KeyboardEvent) => {
  draftValue.value = props.value ?? ''
  ;(event.target as HTMLInputElement).blur()
}

const clearAndSaveStatus = async () => {
  draftValue.value = ''
  await saveChanges()
}

const statusOptions = claimStatuses.map(
  (status): { label: string; value: string } => ({
    label: capitalize(status),
    value: status
  })
)
</script>

<template>
  <USelect
    v-if="type === 'status'"
    v-model="draftValue"
    :items="statusOptions"
    :aria-label="label"
    variant="none"
    class="w-full"
    @change="saveChanges"
  >
    <template #trailing="{ ui }">
      <UButton
        v-if="draftValue"
        icon="i-lucide-x"
        color="neutral"
        variant="link"
        size="xs"
        aria-label="Clear"
        @pointerdown.stop
        @click.stop="clearAndSaveStatus"
      />
      <UIcon v-else name="i-lucide-chevron-down" :class="ui.trailingIcon()" />
    </template>
  </USelect>
  <div v-else class="flex w-full items-center">
    <input
      v-model="draftValue"
      type="text"
      :aria-label="label"
      class="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm text-default outline-none placeholder:text-transparent group-hover:placeholder:text-dimmed focus:placeholder:text-dimmed"
      @blur="saveChanges"
      @keydown.enter="($event.target as HTMLInputElement).blur()"
      @keydown.escape="discardChanges"
    />
    <UButton
      v-if="type === 'link' && value"
      :to="value"
      target="_blank"
      rel="noopener noreferrer"
      icon="i-lucide-external-link"
      color="neutral"
      variant="ghost"
      size="xs"
      class="me-1"
      :aria-label="`Open ${label}`"
    />
  </div>
</template>
