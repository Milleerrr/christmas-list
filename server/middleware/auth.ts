// Every API route other than Better Auth's own needs a signed-in User.
// Pages are gated in the browser by app/middleware/auth.global.ts.
export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname

  if (!path.startsWith('/api/') || path.startsWith('/api/auth/')) return

  await requireUserId(event)
})
