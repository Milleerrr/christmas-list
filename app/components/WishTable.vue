<script setup lang="ts" generic="Row extends Wish">
import type { Wish, WishFields } from '#shared/types/wish'
import type { TableColumn } from '@nuxt/ui'

const props = defineProps<{
  wishes: Row[]
  editable: boolean
  edit?: (wish: Row, changes: Partial<WishFields>) => Promise<Wish>
  add?: (title: string) => Promise<void>
}>()

type Field = keyof WishFields

const fields: { key: Field, label: string }[] = [
  { key: 'title', label: 'Wish' },
  { key: 'link', label: 'Link' },
  { key: 'size', label: 'Size' },
  { key: 'colour', label: 'Colour' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'notes', label: 'Notes' }
]

const columns: TableColumn<Row>[] = fields.map(field => ({
  accessorKey: field.key,
  header: field.label
}))

const saveField = (wish: Row, field: Field) => {
  return async (value: string) => (await props.edit!(wish, { [field]: value }))[field]
}

const newTitle = ref('')
const adding = ref(false)
const failedTitle = ref<string>()

const addWish = async (event: Event) => {
  const title = newTitle.value.trim()
  if (!title || adding.value || !props.add) return

  if (event.type === 'blur' && title === failedTitle.value) return

  adding.value = true
  try {
    await props.add(title)
    newTitle.value = ''
    failedTitle.value = undefined
  } catch {
    failedTitle.value = title
  } finally {
    adding.value = false
  }
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-3">
    <slot name="filters" />

    <UTable
      :data="wishes"
      :columns="columns"
      :get-row-id="(row: Row) => row.id"
      :empty="editable ? 'No wishes yet. Add your first one below.' : 'No wishes yet.'"
      :ui="editable ? {
        td: 'group p-0 hover:bg-elevated/40 focus-within:bg-default focus-within:ring-2 focus-within:ring-primary focus-within:ring-inset'
      } : undefined"
    >
      <template
        v-for="field in fields"
        :key="field.key"
        #[`${field.key}-cell`]="{ row }"
      >
        <div
          v-if="editable"
          class="flex items-center"
        >
          <WishCell
            :value="row.original[field.key]"
            :label="`${field.label} of ${row.original.title}`"
            :placeholder="field.key === 'title' ? 'Untitled' : undefined"
            :save="saveField(row.original, field.key)"
          />
          <UButton
            v-if="field.key === 'link' && row.original.link"
            :to="row.original.link"
            target="_blank"
            rel="noopener noreferrer"
            icon="i-lucide-external-link"
            color="neutral"
            variant="ghost"
            size="xs"
            class="me-1"
            :aria-label="`Open the link for ${row.original.title}`"
          />
        </div>
        <ULink
          v-else-if="field.key === 'link' && row.original.link"
          :to="row.original.link"
          :title="row.original.link"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-1.5 text-primary"
        >
          <span class="truncate underline">{{ row.original.link }}</span>
          <UIcon
            name="i-lucide-external-link"
            class="size-3.5 shrink-0"
          />
        </ULink>
        <span
          v-else
          :title="row.original[field.key] ?? undefined"
          class="block truncate"
        >{{ row.original[field.key] }}</span>
      </template>

      <template
        v-if="editable"
        #body-bottom
      >
        <tr>
          <td
            :colspan="columns.length"
            class="p-0 hover:bg-elevated/40 focus-within:bg-default focus-within:ring-2 focus-within:ring-primary focus-within:ring-inset"
          >
            <label class="flex items-center gap-2 px-3 text-dimmed">
              <UIcon
                name="i-lucide-plus"
                class="size-4 shrink-0"
              />
              <input
                v-model="newTitle"
                type="text"
                placeholder="New wish"
                aria-label="Add a wish"
                :disabled="adding"
                class="w-full bg-transparent py-2.5 text-sm text-default outline-none placeholder:text-dimmed"
                @keydown.enter="addWish"
                @blur="addWish"
              >
            </label>
          </td>
        </tr>
      </template>
    </UTable>
  </div>
</template>
