<script setup lang="ts">
import type { ClaimedWish } from '#shared/types/wish'
import type { TableColumn } from '@nuxt/ui'
import { capitalize } from 'lodash-es'

const year = useSelectedChristmasYear()
const {
  data: claimedWishes,
  status,
  error
} = await useApi('/api/claims', { query: { year } })

const roleLabel = ({ claims }: ClaimedWish) =>
  claims.length > 1 ? 'Gifter, Buyer' : capitalize(claims[0]?.role)

const columns: TableColumn<ClaimedWish>[] = [
  { accessorKey: 'item', header: 'Wish' },
  { id: 'owner', header: 'For', accessorFn: row => row.list.owner.name },
  { id: 'role', header: 'Role', accessorFn: roleLabel },
  { accessorKey: 'cost', header: 'Cost' },
  { accessorKey: 'status', header: 'Status' }
]
</script>

<template>
  <UMain>
    <UContainer class="flex flex-col gap-6 py-10">
      <PageHeader title="You're getting" />

      <ApiErrorAlert
        v-if="status === 'error'"
        title="Could not load your claimed wishes"
        :error
      />

      <p v-else-if="status !== 'success'" class="text-muted">Loading…</p>

      <UTable
        v-else
        :data="claimedWishes"
        :columns="columns"
        :get-row-id="(row: ClaimedWish) => row.id"
        :empty="`You haven't claimed any wishes for ${year} yet.`"
      >
        <template #item-cell="{ row }">
          <WishFieldCell field="item" :value="row.original.item" />
        </template>

        <template #owner-cell="{ row }">
          <ULink
            :to="{ path: `/lists/${row.original.list.id}`, query: { year } }"
            :title="row.original.list.owner.name"
            class="block truncate text-primary underline"
          >
            {{ row.original.list.owner.name }}
          </ULink>
        </template>

        <template #cost-cell="{ row }">
          <WishFieldCell field="cost" :value="row.original.cost" />
        </template>

        <template #status-cell="{ row }">
          {{ capitalize(row.original.status ?? 'claimed') }}
        </template>
      </UTable>
    </UContainer>
  </UMain>
</template>
