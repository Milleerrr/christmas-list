import { and, eq } from 'drizzle-orm'
import { createError } from 'h3'
import type { ClaimRole, Claimers } from '#shared/types/claim'
import { claim } from '../../../shared/db/schema'
import { Service } from '../Service'

export class ClaimService extends Service {
  async add({ actorId, wishIds, userId, role }: { actorId: string, wishIds: string[], userId: string, role: ClaimRole }): Promise<void> {
    await this.requireClaimable({ actorId, wishIds, userIds: [userId] })

    await this.db
      .insert(claim)
      .values([...new Set(wishIds)].map(wishId => ({ wishId, userId, role })))
      .onConflictDoNothing()
  }

  async remove({ actorId, wishId, userId, role }: { actorId: string, wishId: string, userId: string, role: ClaimRole }): Promise<void> {
    await this.requireClaimable({ actorId, wishIds: [wishId], userIds: [] })

    await this.db.delete(claim).where(and(eq(claim.wishId, wishId), eq(claim.userId, userId), eq(claim.role, role)))
  }

  async forWishes(wishIds: string[]): Promise<Map<string, Claimers>> {
    const byWish = new Map(wishIds.map((wishId): [string, Claimers] => [wishId, { buyer: [], gifter: [] }]))
    if (wishIds.length === 0) return byWish

    const rows = await this.db.query.claim.findMany({
      columns: { wishId: true, role: true },
      where: { wishId: { in: wishIds } },
      orderBy: { id: 'asc' },
      with: { user: { columns: { id: true, name: true, image: true } } }
    })

    for (const { wishId, role, user } of rows) byWish.get(wishId)?.[role].push(user)

    return byWish
  }

  private async requireClaimable({ actorId, wishIds, userIds }: { actorId: string, wishIds: string[], userIds: string[] }): Promise<void> {
    const listIds = await this.services.wishes.listIdsOf(wishIds)
    await this.services.lists.requireNotOwner({ userIds: [actorId, ...userIds], listIds })

    const found = await this.services.users.people(userIds)
    if (found.length !== userIds.length) throw createError({ status: 404, message: 'Unknown user' })
  }
}
