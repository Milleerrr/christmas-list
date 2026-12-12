import { asc, count, eq, inArray, sql } from 'drizzle-orm'
import { createError } from 'h3'
import type { ClaimStatus } from '#shared/types/claim'
import type { ClaimedWish, Wish, WishFields } from '#shared/types/wish'
import { wish } from '../../../shared/db/schema'
import { Service } from '../Service'

const wishReturnColumns = {
  id: wish.id,
  item: wish.item,
  link: wish.link,
  cost: wish.cost,
  notes: wish.notes
}

export class WishService extends Service {
  async add({ userId, listId, fields }: { userId: string, listId: string, fields: Pick<WishFields, 'item'> & Partial<WishFields> }): Promise<Wish> {
    await this.services.lists.requireOwner({ userId, listId })

    const [row] = await this.db
      .insert(wish)
      .values({
        listId,
        ...fields,
        position: sql`(select coalesce(max(${wish.position}), 0) + 1 from ${wish} where ${wish.listId} = ${listId})`
      })
      .returning(wishReturnColumns)

    return row!
  }

  async edit({ userId, wishId, changes }: { userId: string, wishId: string, changes: Partial<WishFields> }): Promise<Wish> {
    const [listId] = await this.listIdsOf([wishId])
    await this.services.lists.requireOwner({ userId, listId: listId! })

    if (Object.keys(changes).length === 0) return (await this.find(wishId))

    const [row] = await this.db.update(wish).set(changes).where(eq(wish.id, wishId)).returning(wishReturnColumns)

    return row!
  }

  async forList(listId: string): Promise<Wish[]> {
    return this.db
      .select(wishReturnColumns)
      .from(wish)
      .where(eq(wish.listId, listId))
      .orderBy(asc(wish.position))
  }

  async count(listId: string): Promise<number> {
    const [row] = await this.db.select({ count: count() }).from(wish).where(eq(wish.listId, listId))
    return row?.count ?? 0
  }

  async claimedForList(listId: string): Promise<ClaimedWish[]> {
    const rows = await this.db
      .select({ ...wishReturnColumns, status: wish.status })
      .from(wish)
      .where(eq(wish.listId, listId))
      .orderBy(asc(wish.position))

    const claimers = await this.services.claims.forWishes(rows.map(row => row.id))

    return rows.map(row => ({ ...row, ...claimers.get(row.id)! }))
  }

  async setStatus({ actorId, wishId, status }: { actorId: string, wishId: string, status: ClaimStatus | null }): Promise<void> {
    await this.services.lists.requireNotOwner({ userIds: [actorId], listIds: await this.listIdsOf([wishId]) })

    await this.db.update(wish).set({ status }).where(eq(wish.id, wishId))
  }

  async listIdsOf(wishIds: string[]): Promise<string[]> {
    const uniqueWishIds = [...new Set(wishIds)]
    const rows = await this.db.select({ listId: wish.listId }).from(wish).where(inArray(wish.id, uniqueWishIds))

    if (rows.length !== uniqueWishIds.length) throw createError({ status: 404, message: 'Unknown wish' })

    return [...new Set(rows.map(row => row.listId))]
  }

  private async find(wishId: string): Promise<Wish> {
    const [row] = await this.db.select(wishReturnColumns).from(wish).where(eq(wish.id, wishId))
    if (!row) throw createError({ status: 404, message: 'Unknown wish' })
    return row
  }
}
