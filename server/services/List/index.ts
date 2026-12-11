import { createError } from 'h3'
import type { CreatedList, ListSummary, ListView } from '#shared/types/list'
import { alwaysOfferedYears } from '#shared/utils/christmas-year'
import { list } from '../../../shared/db/schema'
import { Service } from '../Service'

export class ListService extends Service {
  async create(ownerId: string, year: number): Promise<CreatedList> {
    const [row] = await this.db
      .insert(list)
      .values({ ownerId, year })
      .onConflictDoNothing({ target: [list.ownerId, list.year] })
      .returning({ id: list.id, year: list.year })

    if (!row) throw createError({ status: 409, message: `You already have a list for ${year}` })

    return row
  }

  async ownerId(listId: string): Promise<string> {
    return (await this.find(listId)).ownerId
  }

  async read(viewerId: string, listId: string): Promise<ListView> {
    const { id, year, ownerId } = await this.find(listId)
    const [owner] = await this.services.users.people([ownerId])

    if (!owner) throw createError({ status: 404, message: 'Unknown list' })

    return {
      id,
      year,
      ownerName: owner.name,
      mine: ownerId === viewerId,
      wishes: await this.services.wishes.forList(id)
    }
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

  async people(viewerId: string, year: number): Promise<ListSummary[]> {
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
