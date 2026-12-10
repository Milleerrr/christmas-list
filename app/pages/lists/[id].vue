<script setup lang="ts">
import type { Wish, WishFields } from '#shared/types/wish'

const route = useRoute()
const toast = useToast()

const id = computed(() => String(route.params.id))
const { data: list, status } = await useFetch(() => `/api/lists/${id.value}`)

function errorMessage(error: unknown) {
  return (error as { data?: { message?: string } }).data?.message ?? 'Please try again'
}

function replaceWish(saved: Wish) {
  if (!list.value) return
  list.value.wishes = list.value.wishes.map(wish => (wish.id === saved.id ? saved : wish))
}

async function editWish(wish: Wish, changes: Partial<WishFields>) {
  try {
    replaceWish(await $fetch(`/api/wishes/${wish.id}`, { method: 'PATCH', body: changes }))
  } catch (error) {
    toast.add({ title: 'Could not save that change', description: errorMessage(error), color: 'error' })
    throw error
  }
}

async function addWish(title: string) {
  try {
    const added = await $fetch(`/api/lists/${id.value}/wishes`, { method: 'POST', body: { title } })
    list.value?.wishes.push(added)
  } catch (error) {
    toast.add({ title: 'Could not add that wish', description: errorMessage(error), color: 'error' })
    throw error
  }
}
</script>

<template>
  <UMain>
    <UContainer class="flex flex-col gap-6 py-10">
      <UButton
        :to="{ path: '/', query: list ? { year: list.year } : undefined }"
        label="All lists"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="link"
        class="self-start px-0"
      />

      <UAlert
        v-if="status === 'error'"
        title="Could not open this list"
        description="It may not exist. Go back to all lists and try again."
        icon="i-lucide-circle-alert"
        color="error"
        variant="subtle"
      />

      <p
        v-else-if="!list"
        class="text-muted"
      >
        Loading…
      </p>

      <template v-else>
        <h1 class="text-2xl font-semibold text-highlighted">
          {{ list.ownerName }}
        </h1>

        <WishTable
          :wishes="list.wishes"
          :editable="list.mine"
          :edit="editWish"
          :add="addWish"
        />
      </template>
    </UContainer>
  </UMain>
</template>
