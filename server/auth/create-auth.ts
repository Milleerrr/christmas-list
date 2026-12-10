import { betterAuth } from 'better-auth/minimal'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import type { Db } from '../db/client'
import { account, session, user, verification } from '../db/schema'

type Deps = {
  db: Db
  baseURL: string
  secret: string
  google: { clientId: string, clientSecret: string }
}

export function createAuth(deps: Deps) {
  return betterAuth({
    database: drizzleAdapter(deps.db, {
      provider: 'sqlite',
      schema: { user, session, account, verification }
    }),
    baseURL: deps.baseURL,
    secret: deps.secret,
    trustedOrigins: [deps.baseURL],
    advanced: {
      database: {
        generateId: 'uuid'
      }
    },
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60
      }
    },
    emailAndPassword: {
      enabled: true
    },
    socialProviders: {
      google: deps.google
    },
    account: {
      // Google verifies the email, so signing in with Google joins an
      // existing password User with the same email instead of making a second one.
      accountLinking: {
        enabled: true,
        trustedProviders: ['google']
      }
    }
  })
}

export type Auth = ReturnType<typeof createAuth>
