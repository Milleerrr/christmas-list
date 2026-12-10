# Better Auth, with the session cache cleared by hand

We use Better Auth because it gives us Google sign-in, email and password, account linking and the user tables out of the box. Its Nuxt guide reads the session in route middleware through a cached `useFetch`, but Better Auth only marks that cache stale 10 ms after a sign-in or sign-out call returns, so a `navigateTo` straight after it still sees the old session and the User has to click twice. This is a known gap in Better Auth's client, not in our code (see better-auth/better-auth#12832, "Client auth state model", a planned redesign that is still a draft). So `app/lib/auth-client.ts` fetches the session under a cache key we own (`useAuthSession()`), and the sign-in, sign-up and sign-out handlers call `clearAuthSession()` (Nuxt's `clearNuxtData`) before they navigate. Anything new that changes who is signed in must call it too.

## Considered options

- Switch to nuxt-auth-utils. Its session is a `useState` that `fetch()` and `clear()` update directly, so the cache never goes stale. Rejected because it only ships password hashing helpers: we would write sign-up, login, account linking and the user schema ourselves, which is the work Better Auth was chosen to save.
- Use the community `@nuxtjs/better-auth` module, which refreshes the session before redirecting after sign-in, sign-up and sign-out, and adds route protection through `definePageMeta`. Rejected for now because it is pre-1.0 and a Better Auth maintainer said they are not yet confident it will be maintained long term. It is the first thing to try if these gaps keep showing up in more places.
- Clear the session after every successful auth request that isn't a `GET`, from a global `onSuccess` hook on the auth client. Rejected as too broad: only signing in and out should reset the session.
- Ask the server for the session on every page change in the browser. Rejected because it adds a request per page change to work around a caching problem.
- Clear Better Auth's own cache key (`better-auth:session:inferred:/api/auth`). Rejected because the key is internal and could change.

## Revisit when

Better Auth ships the #12832 client redesign, or `@nuxtjs/better-auth` reaches a stable release. If either keeps the session fresh after sign-in and sign-out, delete `useAuthSession()` and `clearAuthSession()` and follow that approach instead.
