import { useAuthSession } from '~/lib/auth-client'

// Every page except /login needs a signed-in User. A signed-in User who opens
// /login goes home instead.
export default defineNuxtRouteMiddleware(async (to) => {
  const { data: session } = await useAuthSession()

  if (to.path === '/login') {
    if (session.value) return navigateTo('/')
    return
  }

  if (!session.value) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
