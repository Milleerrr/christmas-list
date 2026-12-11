<script setup lang="ts">
const props = defineProps<{
  value: string | null
  label: string
  placeholder?: string
  save: (value: string) => Promise<string | null>
}>()
const stored = computed(() => props.value ?? '')
const draft = ref(stored.value)

let saving = false
let again = false

watch(stored, (value, previous) => {
  if (!saving && draft.value === previous) draft.value = value
})

const replaceIfUnchanged = (snapshot: string, next: string) => {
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
    replaceIfUnchanged(snapshot, (await props.save(snapshot)) ?? '')
  } catch {
    replaceIfUnchanged(snapshot, stored.value)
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
