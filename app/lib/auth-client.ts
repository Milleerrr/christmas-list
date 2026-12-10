import { createAuthClient } from 'better-auth/vue'

const SESSION_KEY = 'auth-session'

// No baseURL: requests stay relative, so the SSR session fetch forwards the
// visitor's cookies.
export const authClient = createAuthClient()

export type Session = typeof authClient.$Infer.Session

/**
 * The signed-in User's session, or null, cached by Nuxt under one key.
 * On the server the request forwards the visitor's cookies, and the result is
 * handed to the browser so the first page load doesn't fetch it twice.
 */
export function useAuthSession() {
  return useFetch<Session | null>('/api/auth/get-session', { key: SESSION_KEY })
}

/**
 * Drop the cached session so the next useAuthSession() fetches it again.
 * Call after signing in or out, before navigating, or the auth middleware
 * still sees the old session.
 */
export function clearAuthSession() {
  clearNuxtData(SESSION_KEY)
}
