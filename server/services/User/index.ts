import { eq } from 'drizzle-orm'
import { createError } from 'h3'
import type { Viewer } from '#shared/types/user'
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
}
