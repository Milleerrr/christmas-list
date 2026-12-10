<script setup lang="ts">
import type { Wish, WishFields } from '#shared/types/wish'

const route = useRoute()
const toast = useToast()

const id = computed(() => String(route.params.id))
const { data: list, status } = await useFetch(() => `/api/lists/${id.value}`)

/**
 * Swaps in a new set of **Wish**es. `useFetch` data is a shallow ref, so a
 * change shows only when `list.value` itself is replaced, never by mutating it.
 */
function setWishes(update: (wishes: Wish[]) => Wish[]) {
  if (!list.value) return
  list.value = { ...list.value, wishes: update(list.value.wishes) }
}

function errorMessage(error: unknown) {
  return (error as { data?: { message?: string } }).data?.message ?? 'Please try again'
}

/**
 * Applies the fields one edit changed, as stored. Only those fields: a slower
 * response to an earlier edit of another field must not put that field back.
 */
function applyEdit(saved: Wish, changes: Partial<WishFields>) {
  const changed = Object.fromEntries(Object.keys(changes).map(field => [field, saved[field as keyof WishFields]]))
  setWishes(wishes => wishes.map(wish => (wish.id === saved.id ? { ...wish, ...changed } : wish)))
}

async function editWish(wish: Wish, changes: Partial<WishFields>): Promise<Wish> {
  try {
    const saved = await $fetch(`/api/wishes/${wish.id}`, { method: 'PATCH', body: changes })
    applyEdit(saved, changes)
    return saved
  } catch (error) {
    toast.add({ title: 'Could not save that change', description: errorMessage(error), color: 'error' })
    throw error
  }
}

async function addWish(title: string) {
  try {
    const added = await $fetch(`/api/lists/${id.value}/wishes`, { method: 'POST', body: { title } })
    setWishes(wishes => [...wishes, added])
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
