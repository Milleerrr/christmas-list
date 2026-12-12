import { createError } from 'h3'
import type { Person, Viewer } from '#shared/types/user'
import { Service } from '../Service'

export class UserService extends Service {
  async viewer(userId: string): Promise<Viewer> {
    const row = await this.db.query.user.findFirst({
      columns: { id: true, name: true, image: true, email: true },
      where: { id: userId }
    })

    if (!row) throw createError({ status: 404, message: `Unknown user: ${userId}` })

    return row
  }

  async people(userIds: string[]): Promise<Person[]> {
    if (userIds.length === 0) return []

    return this.db.query.user.findMany({
      columns: { id: true, name: true, image: true },
      where: { id: { in: userIds } }
    })
  }

  async everyoneExcept(userId: string): Promise<Person[]> {
    return this.db.query.user.findMany({
      columns: { id: true, name: true, image: true },
      where: { id: { ne: userId } },
      orderBy: { name: 'asc' }
    })
  }
}
