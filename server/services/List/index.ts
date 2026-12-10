import { eq } from 'drizzle-orm'
import { createError } from 'h3'
import type { CreatedList, ListSummary } from '#shared/types/list'
import { ALWAYS_OFFERED_YEARS } from '#shared/utils/christmas-year'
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

  /** Every **Christmas year** the switcher offers: each year with a **List**, plus 2026 and 2027. Oldest first. */
  async years(): Promise<number[]> {
    const rows = await this.db.selectDistinct({ year: list.year }).from(list)
    const years = new Set([...ALWAYS_OFFERED_YEARS, ...rows.map(row => row.year)])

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
    const names = new Map(
      (await this.services.users.people(rows.map(row => row.ownerId))).map(person => [person.id, person.name])
    )

    const summaries = rows.map(({ id, ownerId }): ListSummary => {
      const ownerName = names.get(ownerId)
      // The foreign key deletes a List with its owner, so a missing name is a bug.
      if (ownerName === undefined) throw new Error(`List ${id} has no owner ${ownerId}`)
      // Wishes arrive with #8; until then every List has none.
      return ownerId === viewerId ? { id, ownerName, mine: true, wishCount: 0 } : { id, ownerName, mine: false }
    })

    return summaries.sort((a, b) => Number(b.mine) - Number(a.mine) || a.ownerName.localeCompare(b.ownerName))
  }
}
