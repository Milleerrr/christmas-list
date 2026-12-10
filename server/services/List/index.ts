import { eq } from 'drizzle-orm'
import { createError } from 'h3'
import type { CreatedList, ListSummary, ListView } from '#shared/types/list'
import { alwaysOfferedYears } from '#shared/utils/christmas-year'
import { list } from '../../../shared/db/schema'
import { Service } from '../Service'

export class ListService extends Service {
  /** Creates `ownerId`'s **List** for `year`. A **User** has at most one per year. */
  async create(ownerId: string, year: number): Promise<CreatedList> {
    const [row] = await this.db
      .insert(list)
      .values({ ownerId, year })
      .onConflictDoNothing({ target: [list.ownerId, list.year] })
      .returning({ id: list.id, year: list.year })

    if (!row) throw createError({ status: 409, message: `You already have a list for ${year}` })

    return row
  }

  /** The **List owner** of `listId`, or a 404 when there is no such **List**. */
  async ownerId(listId: string): Promise<string> {
    return (await this.find(listId)).ownerId
  }

  /** `listId` as any signed-in **User** opens it: the owner's name and the **Wish**es. */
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
      where: eq(list.id, listId)
    })
    if (!row) throw createError({ status: 404, message: 'Unknown list' })
    return row
  }

  /** Every **Christmas year** the switcher offers: each year with a **List**, plus the current and next. Oldest first. */
  async years(): Promise<number[]> {
    const rows = await this.db.selectDistinct({ year: list.year }).from(list)
    const years = new Set([...alwaysOfferedYears(), ...rows.map(row => row.year)])

    return [...years].sort((a, b) => a - b)
  }

  /**
   * Everyone with a **List** for `year`, as `viewerId` sees the home view: the
   * viewer's own **List** first, then the rest by **Display name**. A **User**
   * with no **List** that year does not appear.
   */
  async people(viewerId: string, year: number): Promise<ListSummary[]> {
    const rows = await this.db.query.list.findMany({
      columns: { id: true, ownerId: true },
      where: eq(list.year, year)
    })
    const owners = new Map(
      (await this.services.users.people(rows.map(row => row.ownerId))).map(person => [person.id, person])
    )

    const summaries = await Promise.all(rows.map(async ({ id, ownerId }): Promise<ListSummary[]> => {
      const owner = owners.get(ownerId)
      // An owner deleted since the lists were read takes their List with them.
      if (owner === undefined) return []
      return [{
        id,
        ownerName: owner.name,
        ownerImage: owner.image,
        mine: ownerId === viewerId,
        wishCount: await this.services.wishes.count(id)
      }]
    }))

    return summaries.flat().sort((a, b) => Number(b.mine) - Number(a.mine) || a.ownerName.localeCompare(b.ownerName))
  }
}
