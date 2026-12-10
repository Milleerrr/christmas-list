import { asc, count, eq, sql } from 'drizzle-orm'
import { createError } from 'h3'
import type { Wish, WishFields } from '#shared/types/wish'
import { wish } from '../../../shared/db/schema'
import { Service } from '../Service'

const wishColumns = {
  id: wish.id,
  title: wish.title,
  link: wish.link,
  size: wish.size,
  colour: wish.colour,
  quantity: wish.quantity,
  notes: wish.notes
}

export class WishService extends Service {
  /** Adds a **Wish** to the end of `listId`. Only the **List owner** may. */
  async add(userId: string, listId: string, fields: Pick<WishFields, 'title'> & Partial<WishFields>): Promise<Wish> {
    await this.requireOwner(userId, listId)

    const [row] = await this.db
      .insert(wish)
      .values({
        listId,
        ...fields,
        position: sql`(select coalesce(max(${wish.position}), 0) + 1 from ${wish} where ${wish.listId} = ${listId})`
      })
      .returning(wishColumns)

    return row!
  }

  /**
   * Changes the fields of `wishId` that `changes` names; `null` clears one.
   * Only the **List owner** may. The **Wish** keeps its place and its **Claim**s.
   */
  async edit(userId: string, wishId: string, changes: Partial<WishFields>): Promise<Wish> {
    const found = await this.db.query.wish.findFirst({ columns: { listId: true }, where: eq(wish.id, wishId) })
    if (!found) throw createError({ status: 404, message: 'Unknown wish' })
    await this.requireOwner(userId, found.listId)

    if (Object.keys(changes).length === 0) return (await this.find(wishId))

    const [row] = await this.db.update(wish).set(changes).where(eq(wish.id, wishId)).returning(wishColumns)
    return row!
  }

  /** The **Wish**es on `listId`, in the order they were added. */
  async forList(listId: string): Promise<Wish[]> {
    return this.db
      .select(wishColumns)
      .from(wish)
      .where(eq(wish.listId, listId))
      .orderBy(asc(wish.position))
  }

  /** How many **Wish**es `listId` has. Counts **Wish**es only, never **Claim**s. */
  async count(listId: string): Promise<number> {
    const [row] = await this.db.select({ count: count() }).from(wish).where(eq(wish.listId, listId))
    return row?.count ?? 0
  }

  private async find(wishId: string): Promise<Wish> {
    const [row] = await this.db.select(wishColumns).from(wish).where(eq(wish.id, wishId))
    if (!row) throw createError({ status: 404, message: 'Unknown wish' })
    return row
  }

  private async requireOwner(userId: string, listId: string) {
    const ownerId = await this.services.lists.ownerId(listId)
    if (ownerId !== userId) throw createError({ status: 403, message: 'Only the list owner can change its wishes' })
  }
}
