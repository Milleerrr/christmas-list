import type { ListSummary } from '#shared/types/list'
import type { UserSummary } from '#shared/types/user'
import type { Wish } from '#shared/types/wish'

export type ListWithOwnerAndWishes = {
  id: string
  owner: UserSummary
  wishes: Wish[]
}

export function buildSortedListSummaries(
  listsWithOwners: ListWithOwnerAndWishes[],
  viewerId: string
): ListSummary[] {
  const listSummaries = listsWithOwners.map(
    ({ id, owner, wishes }): ListSummary => {
      const isListOwner = owner.id === viewerId
      return {
        id,
        ownerName: owner.name,
        ownerImage: owner.image ?? null,
        mine: isListOwner,
        wishCount: wishes.length
      }
    }
  )

  return listSummaries.sort(
    (a, b) =>
      Number(b.mine) - Number(a.mine) || a.ownerName.localeCompare(b.ownerName)
  )
}
