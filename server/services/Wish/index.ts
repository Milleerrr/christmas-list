import { and, asc, count, eq, notInArray, sql } from 'drizzle-orm'
import { createError } from 'h3'
import type { ClaimRole, ClaimStatus, WishClaims } from '#shared/types/claim'
import type { Person } from '#shared/types/user'
import type { ClaimedWish, Wish, WishFields } from '#shared/types/wish'
import { claim, wish } from '../../../shared/db/schema'
import { Service } from '../Service'

const wishReturnColumns = {
  id: wish.id,
  item: wish.item,
  link: wish.link,
  cost: wish.cost,
  notes: wish.notes
}

const withClaims = {
  claims: {
    columns: { role: true },
    orderBy: { id: 'asc' },
    with: { user: { columns: { id: true, name: true, image: true } } }
  }
} as const

const toWishClaims = ({ status, claims }: { status: ClaimStatus | null, claims: { role: ClaimRole, user: Person }[] }): WishClaims => ({
  status,
  buyer: claims.filter(found => found.role === 'buyer').map(found => found.user),
  gifter: claims.filter(found => found.role === 'gifter').map(found => found.user)
})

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
    await this.services.lists.requireOwner({ userId, listId: await this.listIdOf(wishId) })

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
    const rows = await this.db.query.wish.findMany({
      columns: { id: true, item: true, link: true, cost: true, notes: true, status: true },
      where: { listId },
      orderBy: { position: 'asc' },
      with: withClaims
    })

    return rows.map(({ status, claims, ...fields }) => ({ ...fields, ...toWishClaims({ status, claims }) }))
  }

  /** Makes `userIds` the wish's claimers in `role`. People already claiming keep their place in the order. */
  async setClaimers({ actorId, wishId, role, userIds }: { actorId: string, wishId: string, role: ClaimRole, userIds: string[] }): Promise<WishClaims> {
    const listId = await this.listIdOf(wishId)
    const uniqueUserIds = [...new Set(userIds)]

    await this.services.lists.requireNotOwner({ userId: actorId, listId })
    for (const userId of uniqueUserIds) await this.services.lists.requireNotOwner({ userId, listId })
    await this.requireUsers(uniqueUserIds)

    this.db.transaction((tx) => {
      tx.delete(claim)
        .where(and(eq(claim.wishId, wishId), eq(claim.role, role), notInArray(claim.userId, uniqueUserIds)))
        .run()

      if (uniqueUserIds.length > 0) {
        tx.insert(claim).values(uniqueUserIds.map(userId => ({ wishId, userId, role }))).onConflictDoNothing().run()
      }
    })

    return this.claimsOf(wishId)
  }

  async claimForMe({ userId, wishIds, role }: { userId: string, wishIds: string[], role: ClaimRole }): Promise<void> {
    const uniqueWishIds = [...new Set(wishIds)]
    if (uniqueWishIds.length === 0) return

    const listIds = new Set(await Promise.all(uniqueWishIds.map(wishId => this.listIdOf(wishId))))
    for (const listId of listIds) await this.services.lists.requireNotOwner({ userId, listId })

    await this.db.insert(claim).values(uniqueWishIds.map(wishId => ({ wishId, userId, role }))).onConflictDoNothing()
  }

  async setStatus({ actorId, wishId, status }: { actorId: string, wishId: string, status: ClaimStatus | null }): Promise<WishClaims> {
    await this.services.lists.requireNotOwner({ userId: actorId, listId: await this.listIdOf(wishId) })

    await this.db.update(wish).set({ status }).where(eq(wish.id, wishId))

    return this.claimsOf(wishId)
  }

  async listIdOf(wishId: string): Promise<string> {
    const [found] = await this.db.select({ listId: wish.listId }).from(wish).where(eq(wish.id, wishId)).limit(1)

    if (!found) throw createError({ status: 404, message: 'Unknown wish' })

    return found.listId
  }

  private async claimsOf(wishId: string): Promise<WishClaims> {
    const row = await this.db.query.wish.findFirst({
      columns: { status: true },
      where: { id: wishId },
      with: withClaims
    })

    if (!row) throw createError({ status: 404, message: 'Unknown wish' })

    return toWishClaims(row)
  }

  private async requireUsers(userIds: string[]): Promise<void> {
    const found = await this.services.users.people(userIds)
    if (found.length !== userIds.length) throw createError({ status: 404, message: 'Unknown user' })
  }

  private async find(wishId: string): Promise<Wish> {
    const [row] = await this.db.select(wishReturnColumns).from(wish).where(eq(wish.id, wishId))
    if (!row) throw createError({ status: 404, message: 'Unknown wish' })
    return row
  }
}
