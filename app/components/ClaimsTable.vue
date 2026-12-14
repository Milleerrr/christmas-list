<script setup lang="ts">
import type { ClaimRole, ClaimStatus } from '#shared/types/claim'
import type { UserSummary } from '#shared/types/user'
import type { WishWithClaims } from '#shared/types/wish'
import type { DropdownMenuItem, TableColumn } from '@nuxt/ui'
import { uniqBy } from 'lodash-es'

const props = defineProps<{
  wishes: WishWithClaims[]
  people: UserSummary[]
  viewerId?: string
  addClaimer: ({
    wish,
    role,
    userId
  }: {
    wish: WishWithClaims
    role: ClaimRole
    userId: string
  }) => Promise<unknown>
  removeClaimer: ({
    wish,
    role,
    userId
  }: {
    wish: WishWithClaims
    role: ClaimRole
    userId: string
  }) => Promise<unknown>
  setStatus: ({
    wish,
    status
  }: {
    wish: WishWithClaims
    status: ClaimStatus | null
  }) => Promise<ClaimStatus | null>
  claimForMe: ({
    wishIds,
    role
  }: {
    wishIds: string[]
    role: ClaimRole
  }) => Promise<unknown>
}>()

const roles: { key: ClaimRole; label: string }[] = [
  { key: 'buyer', label: 'Buyer' },
  { key: 'gifter', label: 'Gifter' }
]

const columns: TableColumn<WishWithClaims>[] = [
  { id: 'select' },
  ...wishFields.map(field => ({ accessorKey: field.key, header: field.label })),
  { id: 'status', header: 'Status' },
  ...roles.map(role => ({ id: role.key, header: role.label }))
]

const getBuyersAndGifters = (wish: WishWithClaims) => [
  ...wish.buyer,
  ...wish.gifter
]

const selectedClaimerFilter = ref('all')

const claimerFilterOptions = computed(() => [
  { label: 'All wishes', value: 'all' },
  ...(props.viewerId ? [{ label: 'Me', value: 'me' }] : []),
  { label: 'Unclaimed', value: 'unclaimed' },
  ...uniqBy(props.wishes.flatMap(getBuyersAndGifters), 'id')
    .filter(person => person.id !== props.viewerId)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(person => ({
      label: person.name,
      value: person.id,
      avatar: { src: person.image ?? undefined, alt: person.name }
    }))
])

watch(claimerFilterOptions, items => {
  if (!items.some(item => item.value === selectedClaimerFilter.value))
    selectedClaimerFilter.value = 'all'
})

const visibleWishes = computed(() =>
  props.wishes.filter(wish => {
    if (selectedClaimerFilter.value === 'all') return true
    if (selectedClaimerFilter.value === 'unclaimed')
      return getBuyersAndGifters(wish).length === 0

    const userId =
      selectedClaimerFilter.value === 'me'
        ? props.viewerId
        : selectedClaimerFilter.value
    return getBuyersAndGifters(wish).some(person => person.id === userId)
  })
)

const rowSelection = ref<Record<string, boolean>>({})

const selectedWishIds = computed(() =>
  visibleWishes.value.map(wish => wish.id).filter(id => rowSelection.value[id])
)

const claiming = ref(false)

const claimSelectedWishes = async (role: ClaimRole) => {
  claiming.value = true
  try {
    await props.claimForMe({ wishIds: selectedWishIds.value, role })
    rowSelection.value = {}
  } finally {
    claiming.value = false
  }
}

const claimRoleOptions = computed((): DropdownMenuItem[] =>
  roles.map(role => ({
    label: `As ${role.label.toLowerCase()}`,
    onSelect: () => claimSelectedWishes(role.key)
  }))
)

const setSaveStatus = (wish: WishWithClaims) => {
  return (value: string | null) =>
    props.setStatus({ wish, status: value as ClaimStatus | null })
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-3">
    <div class="flex flex-wrap items-center gap-3">
      <USelectMenu
        v-model="selectedClaimerFilter"
        :items="claimerFilterOptions"
        value-key="value"
        :search-input="false"
        aria-label="Filter by claimer"
        icon="i-lucide-filter"
        class="w-48"
      />

      <div
        v-if="selectedWishIds.length"
        class="flex items-center gap-2 text-sm"
      >
        <span class="text-muted">{{ selectedWishIds.length }} selected</span>
        <UDropdownMenu :items="claimRoleOptions">
          <UButton
            label="Claim for me"
            trailing-icon="i-lucide-chevron-down"
            size="sm"
            :loading="claiming"
          />
        </UDropdownMenu>
        <UButton
          label="Clear"
          color="neutral"
          variant="ghost"
          size="sm"
          @click="rowSelection = {}"
        />
      </div>
    </div>

    <UTable
      v-model:row-selection="rowSelection"
      :data="visibleWishes"
      :columns="columns"
      :get-row-id="(row: WishWithClaims) => row.id"
      empty="No wishes yet."
    >
      <template #select-header="{ table }">
        <UCheckbox
          :model-value="
            table.getIsSomePageRowsSelected()
              ? 'indeterminate'
              : table.getIsAllPageRowsSelected()
          "
          aria-label="Select all"
          @update:model-value="
            (value: boolean | 'indeterminate') =>
              table.toggleAllPageRowsSelected(!!value)
          "
        />
      </template>

      <template #select-cell="{ row }">
        <UCheckbox
          :model-value="row.getIsSelected()"
          :aria-label="`Select ${row.original.item}`"
          @update:model-value="
            (value: boolean | 'indeterminate') => row.toggleSelected(!!value)
          "
        />
      </template>

      <template #status-cell="{ row }">
        <WishCell
          type="status"
          :value="row.original.status"
          :label="`Status of ${row.original.item}`"
          :save="setSaveStatus(row.original)"
        />
      </template>

      <template
        v-for="role in roles"
        :key="role.key"
        #[`${role.key}-cell`]="{ row }"
      >
        <ClaimersCell
          :value="row.original[role.key]"
          :people="people"
          :label="`${role.label} of ${row.original.item}`"
          :add="
            (userId: string) =>
              addClaimer({ wish: row.original, role: role.key, userId })
          "
          :remove="
            (userId: string) =>
              removeClaimer({ wish: row.original, role: role.key, userId })
          "
        />
      </template>

      <template
        v-for="field in wishFields"
        :key="field.key"
        #[`${field.key}-cell`]="{ row }"
      >
        <WishFieldCell :field="field.key" :value="row.original[field.key]" />
      </template>
    </UTable>
  </div>
</template>
