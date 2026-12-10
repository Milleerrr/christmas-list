import { createAuthClient } from 'better-auth/vue'

const SESSION_KEY = 'auth-session'

export const authClient = createAuthClient()

export type Session = typeof authClient.$Infer.Session

/**
 * The signed-in User's session, or null, cached by Nuxt under one key.
 * Fetched once, on the first page load, then reused on every page change
 * until clearAuthSession() drops it.
 */
export function useAuthSession() {
  return useFetch<Session | null>('/api/auth/get-session', { key: SESSION_KEY })
}

export function clearAuthSession() {
  clearNuxtData(SESSION_KEY)
}
