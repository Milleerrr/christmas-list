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

let isEditing = false
let hasUnsavedTyping = false

watch(savedValue, (value, previous) => {
  if (!hasUnsavedTyping && draftValue.value === previous)
    draftValue.value = value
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
  hasUnsavedTyping = false

  const snapshot = draftValue.value
  if (snapshot === savedValue.value) return

  const isStillNamingWish = isEditing && props.type === 'item' && !snapshot
  if (isStillNamingWish) return

  try {
    const value = props.type === 'status' ? snapshot || null : snapshot
    const storedValue = (await props.save(value)) ?? ''
    if (!isEditing) updateDraftIfUnchanged({ snapshot, next: storedValue })
  } catch {
    if (!isEditing) updateDraftIfUnchanged({ snapshot, next: savedValue.value })
  }
}

const { saveAfterTypingStops, saveNow, cancelPendingSave } =
  useDebouncedSaveQueue(saveChanges)

const saveWhileTyping = () => {
  hasUnsavedTyping = true
  saveAfterTypingStops()
}

const finishEditing = () => {
  isEditing = false
  saveNow()
}

const discardChanges = (event: KeyboardEvent) => {
  cancelPendingSave()
  hasUnsavedTyping = false
  draftValue.value = savedValue.value
  ;(event.target as HTMLInputElement).blur()
}

const clearAndSaveStatus = () => {
  draftValue.value = ''
  saveNow()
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
    @change="saveNow"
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
      @focus="isEditing = true"
      @input="saveWhileTyping"
      @blur="finishEditing"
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
