import type { H3Event } from 'h3'
import { createError } from 'h3'
import { createAuth, type Auth } from '../auth/create-auth'
import { env } from '../env'
import { getDb } from './db'

let auth: Auth | undefined

/** The app's Better Auth instance, built on first use. */
export function getAuth(): Auth {
  auth ??= createAuth({
    db: getDb(),
    baseURL: env().BETTER_AUTH_URL,
    secret: env().BETTER_AUTH_SECRET,
    google: {
      clientId: env().GOOGLE_CLIENT_ID,
      clientSecret: env().GOOGLE_CLIENT_SECRET
    }
  })
  return auth
}

/**
 * The signed-in **User**'s id, or a 401 when the request has no session.
 * Looked up once per request and kept on the event.
 */
export async function requireUserId(event: H3Event): Promise<string> {
  if (event.context.userId) return event.context.userId

  const session = await getAuth().api.getSession({ headers: event.headers })

  if (!session) throw createError({ status: 401, message: 'Sign in first' })

  event.context.userId = session.user.id
  return session.user.id
}
