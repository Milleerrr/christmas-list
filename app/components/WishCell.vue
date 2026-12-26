<script setup lang="ts">
import type { WishCost, WishFieldName } from '#shared/types/wish'
import { claimStatuses } from '#shared/utils/claims'
import { capitalize } from 'lodash-es'

type WishCellProps = { label: string } & (
  | {
      type: 'cost'
      value: WishCost
      save: (cost: WishCost) => Promise<void>
    }
  | {
      type: WishFieldName | 'status'
      value: string | null
      save: (value: string | null) => Promise<string | null>
    }
)

const props = defineProps<WishCellProps>()
const savedValue = computed(() =>
  props.type === 'cost' ? '' : (props.value ?? '')
)
const draftValue = ref(savedValue.value)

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
  if (props.type === 'cost') return

  const snapshot = draftValue.value
  if (snapshot === savedValue.value) return

  const isStillNamingWish = isEditing() && props.type === 'item' && !snapshot
  if (isStillNamingWish) return

  try {
    const value = props.type === 'status' ? snapshot || null : snapshot
    const storedValue = (await props.save(value)) ?? ''
    if (!isEditing()) updateDraftIfUnchanged({ snapshot, next: storedValue })
  } catch {
    if (!isEditing())
      updateDraftIfUnchanged({ snapshot, next: savedValue.value })
  }
}

const {
  saveSelection,
  saveAfterTyping,
  startEditing,
  finishEditing,
  discardUnsavedInput,
  isEditing,
  hasUnsavedInput
} = useDebouncedSaveQueue(saveChanges)

watch(savedValue, (value, previous) => {
  if (!hasUnsavedInput() && draftValue.value === previous)
    draftValue.value = value
})

const discardChanges = (event: KeyboardEvent) => {
  discardUnsavedInput()
  draftValue.value = savedValue.value
  ;(event.target as HTMLInputElement).blur()
}

const clearAndSaveStatus = () => {
  draftValue.value = ''
  saveSelection()
}

const statusOptions = claimStatuses.map(
  (status): { label: string; value: string } => ({
    label: capitalize(status),
    value: status
  })
)
</script>

<template>
  <CostCell
    v-if="props.type === 'cost'"
    :cost="props.value"
    :label="label"
    :save="props.save"
  />
  <USelect
    v-else-if="type === 'status'"
    v-model="draftValue"
    :items="statusOptions"
    :aria-label="label"
    variant="none"
    class="w-full"
    @change="saveSelection"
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
    <UInput
      v-model="draftValue"
      :aria-label="label"
      variant="none"
      class="w-full min-w-0"
      :ui="{ base: 'px-3 py-2.5 text-default' }"
      @focus="startEditing"
      @input="saveAfterTyping"
      @blur="finishEditing"
      @keydown.enter="($event.target as HTMLInputElement).blur()"
      @keydown.escape="discardChanges"
    />
    <UButton
      v-if="props.type === 'link' && props.value"
      :to="props.value"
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
