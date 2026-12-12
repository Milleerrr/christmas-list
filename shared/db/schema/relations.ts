import { defineRelations } from 'drizzle-orm'
import * as schema from './index.ts'

export const relations = defineRelations(schema, r => ({
  user: {
    sessions: r.many.session({ from: r.user.id, to: r.session.userId }),
    accounts: r.many.account({ from: r.user.id, to: r.account.userId }),
    lists: r.many.list({ from: r.user.id, to: r.list.ownerId }),
    claims: r.many.claim({ from: r.user.id, to: r.claim.userId })
  },
  session: {
    user: r.one.user({ from: r.session.userId, to: r.user.id, optional: false })
  },
  account: {
    user: r.one.user({ from: r.account.userId, to: r.user.id, optional: false })
  },
  list: {
    owner: r.one.user({ from: r.list.ownerId, to: r.user.id, optional: false }),
    wishes: r.many.wish({ from: r.list.id, to: r.wish.listId })
  },
  wish: {
    list: r.one.list({ from: r.wish.listId, to: r.list.id, optional: false }),
    claims: r.many.claim({ from: r.wish.id, to: r.claim.wishId })
  },
  claim: {
    wish: r.one.wish({ from: r.claim.wishId, to: r.wish.id, optional: false }),
    user: r.one.user({ from: r.claim.userId, to: r.user.id, optional: false })
  }
}))
