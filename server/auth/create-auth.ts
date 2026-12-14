import { betterAuth } from 'better-auth/minimal'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { haveIBeenPwned } from 'better-auth/plugins/haveibeenpwned'
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH
} from '../../shared/utils/password'
import type { Db } from '../db/client'
import * as schema from '../../shared/db/schema'

type Deps = {
  db: Db
  baseURL: string
  secret: string
  google: { clientId: string; clientSecret: string }
}

export function createAuth(deps: Deps) {
  return betterAuth({
    database: drizzleAdapter(deps.db, {
      provider: 'sqlite',
      schema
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
      enabled: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH
    },
    plugins: [
      haveIBeenPwned({
        customPasswordCompromisedMessage:
          'This password has appeared in a data breach. Please choose a different one.'
      })
    ],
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
