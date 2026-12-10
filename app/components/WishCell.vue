<script setup lang="ts">
// One cell of the List owner's table, edited in place like a spreadsheet:
// click it and type. The change saves when the cell loses focus or on Enter;
// Escape puts the saved value back.
const props = defineProps<{
  value: string | null
  label: string
  placeholder?: string
  save: (value: string) => Promise<void>
}>()

const draft = ref(props.value ?? '')
const saving = ref(false)

watch(() => props.value, (value) => {
  draft.value = value ?? ''
})

async function commit() {
  if (saving.value || draft.value === (props.value ?? '')) return
  saving.value = true
  try {
    await props.save(draft.value)
  } catch {
    draft.value = props.value ?? ''
  } finally {
    saving.value = false
  }
}

function revert(event: KeyboardEvent) {
  draft.value = props.value ?? ''
  ;(event.target as HTMLInputElement).blur()
}
</script>

<template>
  <UInput
    v-model="draft"
    variant="ghost"
    :aria-label="label"
    :placeholder="placeholder"
    :loading="saving"
    class="w-full"
    @blur="commit"
    @keydown.enter="($event.target as HTMLInputElement).blur()"
    @keydown.escape="revert"
  />
</template>
