<script setup lang="ts">
// One cell of the List owner's table, edited in place like a spreadsheet:
// click it and type. The change saves when the cell loses focus or on Enter;
// Escape puts the saved value back.
const props = defineProps<{
  value: string | null
  label: string
  placeholder?: string
  /** Saves the typed text and resolves to the value as stored (trimmed, and so on). */
  save: (value: string) => Promise<string | null>
}>()

const draft = ref(props.value ?? '')
const saving = ref(false)
// A commit asked for while a save is in flight runs once that save is done.
let queued = false

// Follow the stored value unless the owner has typed something not yet saved.
watch(() => props.value, (value, previous) => {
  if (!saving.value && draft.value === (previous ?? '')) draft.value = value ?? ''
})

async function commit() {
  if (saving.value) {
    queued = true
    return
  }
  if (draft.value === (props.value ?? '')) return

  const sent = draft.value
  saving.value = true
  try {
    const saved = await props.save(sent)
    if (draft.value === sent) draft.value = saved ?? ''
  } catch {
    if (draft.value === sent) draft.value = props.value ?? ''
  } finally {
    saving.value = false
  }

  if (queued) {
    queued = false
    await commit()
  }
}

function revert(event: KeyboardEvent) {
  draft.value = props.value ?? ''
  ;(event.target as HTMLInputElement).blur()
}
</script>

<template>
  <input
    v-model="draft"
    type="text"
    :aria-label="label"
    :placeholder="placeholder ?? 'Empty'"
    class="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm text-default outline-none placeholder:text-transparent group-hover:placeholder:text-dimmed focus:placeholder:text-dimmed"
    @blur="commit"
    @keydown.enter="($event.target as HTMLInputElement).blur()"
    @keydown.escape="revert"
  >
</template>
