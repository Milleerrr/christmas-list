import { createError } from 'h3'
import type { CreatedList, ListSummary, ListView } from '#shared/types/list'
import type { Person } from '#shared/types/user'
import { alwaysOfferedYears } from '#shared/utils/christmas-year'
import { list } from '../../../shared/db/schema'
import { Service } from '../Service'

export class ListService extends Service {
  async create({ ownerId, year }: { ownerId: string, year: number }): Promise<CreatedList> {
    const [row] = await this.db
      .insert(list)
      .values({ ownerId, year })
      .onConflictDoNothing({ target: [list.ownerId, list.year] })
      .returning({ id: list.id, year: list.year })

    if (!row) throw createError({ status: 409, message: `You already have a list for ${year}` })

    return row
  }

  async ownerId(listId: string): Promise<string> {
    const row = await this.db.query.list.findFirst({
      columns: { ownerId: true },
      where: { id: listId }
    })

    if (!row) throw createError({ status: 404, message: 'Unknown list' })

    return row.ownerId
  }

  async requireOwner({ userId, listId }: { userId: string, listId: string }): Promise<void> {
    if (await this.ownerId(listId) !== userId) throw createError({ status: 403, message: 'Only the list owner can do that' })
  }

  async requireNotOwner({ userIds, listIds }: { userIds: string[], listIds: string[] }): Promise<void> {
    const uniqueListIds = [...new Set(listIds)]
    const rows = await this.db.query.list.findMany({
      columns: { ownerId: true },
      where: { id: { in: uniqueListIds } }
    })

    if (rows.length !== uniqueListIds.length) throw createError({ status: 404, message: 'Unknown list' })
    if (rows.some(row => userIds.includes(row.ownerId))) throw createError({ status: 403, message: 'The list owner can\'t do that' })
  }

  async read({ viewerId, listId }: { viewerId: string, listId: string }): Promise<ListView> {
    const { id, year, ownerId } = await this.find(listId)
    const [owner] = await this.services.users.people([ownerId])

    if (!owner) throw createError({ status: 404, message: 'Unknown list' })

    const base = { id, year, ownerName: owner.name }

    if (ownerId === viewerId) return { ...base, mine: true, wishes: await this.services.wishes.forList(id) }

    return { ...base, mine: false, wishes: await this.services.wishes.claimedForList(id) }
  }

  async claimablePeople(listId: string): Promise<Person[]> {
    return this.services.users.everyoneExcept(await this.ownerId(listId))
  }

  private async find(listId: string) {
    const row = await this.db.query.list.findFirst({
      columns: { id: true, year: true, ownerId: true },
      where: { id: listId }
    })

    if (!row) throw createError({ status: 404, message: 'Unknown list' })

    return row
  }

  async years(): Promise<number[]> {
    const rows = await this.db.selectDistinct({ year: list.year }).from(list)
    const years = new Set([...alwaysOfferedYears(), ...rows.map(row => row.year)])

    return [...years].sort((a, b) => a - b)
  }

  async people({ viewerId, year }: { viewerId: string, year: number }): Promise<ListSummary[]> {
    const listsWithOwners = await this.db.query.list.findMany({
      columns: { id: true, ownerId: true },
      where: { year },
      with: {
        owner: true,
        wishes: true
      }
    })

    const listSummaries = listsWithOwners.map(({ id, owner, wishes }): ListSummary => {
      return {
        id,
        ownerName: owner.name,
        ownerImage: owner.image ?? null,
        mine: owner.id === viewerId,
        wishCount: wishes.length
      }
    })

    return listSummaries.flat().sort((a, b) => Number(b.mine) - Number(a.mine) || a.ownerName.localeCompare(b.ownerName))
  }
}
