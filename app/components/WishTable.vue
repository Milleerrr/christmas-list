<script setup lang="ts" generic="Row extends Wish">
import type { TableColumn } from '@nuxt/ui'
import type { Wish, WishFields } from '#shared/types/wish'

// A **List** as a table: one row per **Wish**, one column per field. The owner
// edits cells in place and adds a **Wish** from the empty row at the bottom;
// everyone else reads it. Views of other people's Lists pass their own extra
// columns (`extraColumns`, with `#<id>-cell` slots) and filters (`#filters`).
const props = defineProps<{
  wishes: Row[]
  editable: boolean
  extraColumns?: TableColumn<Row>[]
  edit?: (wish: Row, changes: Partial<WishFields>) => Promise<Wish>
  add?: (title: string) => Promise<void>
}>()

type Field = keyof WishFields

const fields: { key: Field, label: string, width: string }[] = [
  { key: 'title', label: 'Wish', width: 'min-w-56' },
  { key: 'link', label: 'Link', width: 'min-w-56' },
  { key: 'size', label: 'Size', width: 'min-w-28' },
  { key: 'colour', label: 'Colour', width: 'min-w-28' },
  { key: 'quantity', label: 'Quantity', width: 'min-w-28' },
  { key: 'notes', label: 'Notes', width: 'min-w-64' }
]

const columns = computed<TableColumn<Row>[]>(() => [
  ...fields.map(field => ({
    accessorKey: field.key,
    header: field.label,
    meta: { class: { th: field.width, td: field.width } }
  })),
  ...(props.extraColumns ?? [])
])

function saveField(wish: Row, field: Field) {
  return async (value: string) => (await props.edit!(wish, { [field]: value }))[field]
}

const newTitle = ref('')
const adding = ref(false)
// The title that last failed to add, so leaving the row does not send it again.
const failedTitle = ref<string>()

async function addWish(event: Event) {
  const title = newTitle.value.trim()
  if (!title || adding.value || !props.add) return
  if (event.type === 'blur' && title === failedTitle.value) return
  adding.value = true
  try {
    await props.add(title)
    newTitle.value = ''
    failedTitle.value = undefined
  } catch {
    // The page has already said why.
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
      class="rounded-lg border border-default"
      :ui="{ td: editable ? 'px-2 py-1' : undefined }"
    >
      <template
        v-for="field in fields"
        :key="field.key"
        #[`${field.key}-cell`]="{ row }"
      >
        <div
          v-if="editable"
          class="flex items-center gap-1"
        >
          <WishCell
            :value="row.original[field.key]"
            :label="`${field.label} of ${row.original.title}`"
            :placeholder="field.key === 'title' ? 'Title' : undefined"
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
            size="sm"
            :aria-label="`Open the link for ${row.original.title}`"
          />
        </div>
        <template v-else-if="field.key === 'link' && row.original.link">
          <ULink
            :to="row.original.link"
            target="_blank"
            rel="noopener noreferrer"
            class="text-primary underline"
          >
            {{ row.original.link }}
          </ULink>
        </template>
        <span
          v-else
          :class="field.key === 'title' ? 'text-highlighted' : undefined"
        >{{ row.original[field.key] }}</span>
      </template>

      <template
        v-if="editable"
        #body-bottom
      >
        <tr>
          <td class="px-2 py-1">
            <UInput
              v-model="newTitle"
              variant="ghost"
              icon="i-lucide-plus"
              placeholder="Add a wish"
              aria-label="Add a wish"
              :loading="adding"
              class="w-full"
              @keydown.enter="addWish"
              @blur="addWish"
            />
          </td>
          <td :colspan="columns.length - 1" />
        </tr>
      </template>
    </UTable>
  </div>
</template>
