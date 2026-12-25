<script setup lang="ts">
import type {
  Wish,
  WishCost,
  WishFieldName,
  WishFields
} from '#shared/types/wish'
import type { TableColumn } from '@nuxt/ui'

const props = defineProps<{
  wishes: Wish[]
  edit: ({
    wish,
    changes
  }: {
    wish: Wish
    changes: Partial<WishFields>
  }) => Promise<Wish>
  add: (title: string) => Promise<void>
}>()

const columns: TableColumn<Wish>[] = wishFields.map(field => ({
  id: field.key,
  header: field.label
}))

const saveField = ({ wish, field }: { wish: Wish; field: WishFieldName }) => {
  return async (value: string | null) =>
    (await props.edit({ wish, changes: { [field]: value } }))[field]
}

const saveCost = (wish: Wish) => {
  return async (cost: WishCost) => {
    await props.edit({ wish, changes: cost })
  }
}

const newTitle = ref('')
const adding = ref(false)
const failedTitle = ref<string>()

const addWish = async (event: Event) => {
  const title = newTitle.value.trim()
  if (!title || adding.value) return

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
  <UTable
    :data="wishes"
    :columns="columns"
    :get-row-id="(row: Wish) => row.id"
    empty="No wishes yet. Add your first one below."
    :ui="{
      td: 'group p-0 hover:bg-elevated/40 focus-within:bg-default focus-within:ring-2 focus-within:ring-primary focus-within:ring-inset'
    }"
  >
    <template
      v-for="field in wishFields"
      :key="field.key"
      #[`${field.key}-cell`]="{ row }"
    >
      <CostCell
        v-if="field.key === 'cost'"
        :cost-minor="row.original.costMinor"
        :cost-currency="row.original.costCurrency"
        :label="`${field.label} of ${row.original.item}`"
        :save="saveCost(row.original)"
      />
      <WishCell
        v-else
        :type="field.key"
        :value="row.original[field.key]"
        :label="`${field.label} of ${row.original.item}`"
        :save="saveField({ wish: row.original, field: field.key })"
      />
    </template>

    <template #body-bottom>
      <tr>
        <td
          :colspan="columns.length"
          class="p-0 hover:bg-elevated/40 focus-within:bg-default focus-within:ring-2 focus-within:ring-primary focus-within:ring-inset"
        >
          <label class="flex items-center gap-2 px-3 text-dimmed">
            <UIcon name="i-lucide-plus" class="size-4 shrink-0" />
            <input
              v-model="newTitle"
              type="text"
              placeholder="New wish"
              aria-label="Add a wish"
              :disabled="adding"
              class="w-full bg-transparent py-2.5 text-sm text-default outline-none placeholder:text-dimmed"
              @keydown.enter="addWish"
              @blur="addWish"
            />
          </label>
        </td>
      </tr>
    </template>
  </UTable>
</template>
