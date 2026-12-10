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
  { key: 'title', label: 'Wish', width: 'w-56' },
  { key: 'link', label: 'Link', width: 'w-56' },
  { key: 'size', label: 'Size', width: 'w-28' },
  { key: 'colour', label: 'Colour', width: 'w-28' },
  { key: 'quantity', label: 'Quantity', width: 'w-28' },
  { key: 'notes', label: 'Notes', width: 'w-64' }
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

    <!-- A grid like a document table: every cell ruled, and each of the owner's
         cells an input that fills it, outlined while it has focus. Columns have
         fixed widths and long values are cut off, so the owner's view and
         everyone else's are laid out the same. -->
    <UTable
      :data="wishes"
      :columns="columns"
      :get-row-id="(row: Row) => row.id"
      :empty="editable ? 'No wishes yet. Add your first one below.' : 'No wishes yet.'"
      class="rounded-lg border border-default"
      :ui="{
        base: 'w-full table-fixed border-collapse',
        thead: 'bg-elevated/50',
        separator: 'hidden',
        tbody: 'divide-y divide-default',
        th: 'border-e border-b border-default px-3 py-2 text-xs font-medium text-muted last:border-e-0',
        td: editable
          ? 'group border-e border-default p-0 text-default last:border-e-0 hover:bg-elevated/40 focus-within:bg-default focus-within:ring-2 focus-within:ring-primary focus-within:ring-inset'
          : 'border-e border-default px-3 py-2.5 text-default last:border-e-0'
      }"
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
