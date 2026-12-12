<script setup lang="ts">
import type { WishType } from '#shared/types/wish'
import { claimStatusSchema } from '#shared/utils/claims'
import { capitalize } from 'lodash-es'

const props = defineProps<{
  type: WishType | 'status'
  value: string | null
  label: string
  save: (value: string | null) => Promise<string | null>
}>()
const stored = computed(() => props.value ?? '')
const draft = ref(stored.value)

let saving = false
let again = false

watch(stored, (value, previous) => {
  if (!saving && draft.value === previous) draft.value = value
})

const replaceIfUnchanged = ({ snapshot, next }: { snapshot: string, next: string }) => {
  if (draft.value === snapshot) {
    draft.value = next
  }
}

const commit = async () => {
  if (saving) {
    again = true
    return
  }

  const snapshot = draft.value
  if (snapshot === stored.value) return

  saving = true
  try {
    const value = props.type === 'status' ? snapshot || null : snapshot
    replaceIfUnchanged({ snapshot, next: (await props.save(value)) ?? '' })
  } catch {
    replaceIfUnchanged({ snapshot, next: stored.value })
  } finally {
    saving = false
  }

  if (!again) return
  again = false

  await commit()
}

const revert = (event: KeyboardEvent) => {
  draft.value = props.value ?? ''
  ;(event.target as HTMLInputElement).blur()
}

const clear = async () => {
  draft.value = ''
  await commit()
}

const statusOptions = claimStatusSchema.map((status): { label: string, value: string } => ({
  label: capitalize(status),
  value: status
}))
</script>

<template>
  <USelect
    v-if="type === 'status'"
    v-model="draft"
    :items="statusOptions"
    :aria-label="label"
    variant="none"
    class="w-full"
    @change="commit"
  >
    <template #trailing="{ ui }">
      <UButton
        v-if="draft"
        icon="i-lucide-x"
        color="neutral"
        variant="link"
        size="xs"
        aria-label="Clear"
        @pointerdown.stop
        @click.stop="clear"
      />
      <UIcon
        v-else
        name="i-lucide-chevron-down"
        :class="ui.trailingIcon()"
      />
    </template>
  </USelect>
  <div
    v-else
    class="flex w-full items-center"
  >
    <input
      v-model="draft"
      type="text"
      :aria-label="label"
      class="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm text-default outline-none placeholder:text-transparent group-hover:placeholder:text-dimmed focus:placeholder:text-dimmed"
      @blur="commit"
      @keydown.enter="($event.target as HTMLInputElement).blur()"
      @keydown.escape="revert"
    >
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
