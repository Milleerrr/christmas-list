import { eq } from 'drizzle-orm'
import { createError } from 'h3'
import type { Viewer } from '#shared/types/user'
import { user } from '../../db/schema'
import { Service } from '../Service'

export class UserService extends Service {
  async viewer(userId: string): Promise<Viewer> {
    const row = this.db.select({ id: user.id, displayName: user.name })
      .from(user)
      .where(eq(user.id, userId))
      .get()

    if (!row) throw createError({ status: 404, message: `Unknown user: ${userId}` })

    return row
  }
}
