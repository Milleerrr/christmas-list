import { eq, inArray } from 'drizzle-orm'
import { createError } from 'h3'
import type { Person, Viewer } from '#shared/types/user'
import { user } from '../../../shared/db/schema'
import { Service } from '../Service'

export class UserService extends Service {
  async viewer(userId: string): Promise<Viewer> {
    const row = await this.db.query.user.findFirst({
      columns: { id: true, name: true, image: true, email: true },
      where: eq(user.id, userId)
    })

    if (!row) throw createError({ status: 404, message: `Unknown user: ${userId}` })

    return row
  }

  /** The **Display name** and picture of each of `userIds` that exists. */
  async people(userIds: string[]): Promise<Person[]> {
    if (userIds.length === 0) return []

    return this.db.query.user.findMany({
      columns: { id: true, name: true, image: true },
      where: inArray(user.id, userIds)
    })
  }
}
