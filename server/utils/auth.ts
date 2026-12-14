import type { H3Event } from 'h3'
import { createError } from 'h3'
import { createAuth, type Auth } from '../auth/create-auth'
import { env } from '../env'
import { getDb } from './db'

let auth: Auth | undefined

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

export async function requireUserId(event: H3Event): Promise<void> {
  const session = await getAuth().api.getSession({ headers: event.headers })

  if (!session) throw createError({ status: 401, message: 'Sign in first' })

  event.context.userId = session.user.id
}

export function getUserId(event: H3Event): string {
  const { userId } = event.context

  if (!userId)
    throw new Error(
      `No signed-in user on ${event.path}: is it outside the auth middleware?`
    )

  return userId
}
