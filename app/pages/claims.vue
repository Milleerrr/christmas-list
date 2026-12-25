<script setup lang="ts">
import type { ClaimedWish } from '#shared/types/wish'
import type { TableColumn } from '@nuxt/ui'
import { capitalize } from 'lodash-es'

const year = useSelectedChristmasYear()
const {
  data: claimedWishes,
  pending,
  error
} = await useApi('/api/claims', { query: { year } })

const roleLabels = ({ claims }: ClaimedWish) =>
  claims.map(({ role }) => capitalize(role)).join(', ')

// Only a Buyer who is splitting the Cost has a share to show.
const myShare = ({
  claims,
  costMinor,
  costCurrency,
  buyerCount
}: ClaimedWish) =>
  costMinor !== null &&
  buyerCount > 1 &&
  claims.some(({ role }) => role === 'buyer')
    ? `Your share ${formatCost(splitCost(costMinor, buyerCount), costCurrency)}`
    : undefined

const columns: TableColumn<ClaimedWish>[] = [
  { accessorKey: 'item', header: 'Wish' },
  { id: 'owner', header: 'For', accessorFn: row => row.list.owner.name },
  { id: 'role', header: 'Role', accessorFn: roleLabels },
  { id: 'cost', header: 'Cost' },
  { accessorKey: 'status', header: 'Status' }
]
</script>

<template>
  <UMain>
    <UContainer class="flex flex-col gap-6 py-10">
      <PageHeader title="You're getting" />

      <ApiState
        :loading="pending"
        :error
        error-title="Could not load your claimed wishes"
      >
        <UTable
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
            <WishCost
              :cost-minor="row.original.costMinor"
              :cost-currency="row.original.costCurrency"
              :share="myShare(row.original)"
            />
          </template>

          <template #status-cell="{ row }">
            {{ capitalize(row.original.status ?? 'claimed') }}
          </template>
        </UTable>
      </ApiState>
    </UContainer>
  </UMain>
</template>
