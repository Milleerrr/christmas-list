import { eq } from 'drizzle-orm'
import type { Db } from '../db/client'
import { user } from '../db/schema'

export interface Viewer {
  id: string
  displayName: string
}

export class UnknownUserError extends Error {
  constructor(readonly userId: string) {
    super(`Unknown user: ${userId}`)
    this.name = 'UnknownUserError'
  }
}

/**
 * The lists module: the only domain seam for Lists, Wishes, and Claims.
 * Every public function takes a user id. It knows nothing about how that
 * user signed in.
 */
export function createLists(db: Db) {
  return {
    async viewer(userId: string): Promise<Viewer> {
      const row = db.select({ id: user.id, displayName: user.name })
        .from(user)
        .where(eq(user.id, userId))
        .get()
      if (!row) throw new UnknownUserError(userId)
      return row
    }
  }
}

export type Lists = ReturnType<typeof createLists>
