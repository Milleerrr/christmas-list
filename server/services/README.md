# Services

Business logic lives here, one folder per domain concept (`User/`, later `List/`, `Wish/`, `Claim/`). API routes stay thin: validate, call a service, return.

## Adding an action

1. **Route** in `server/api/<resource>/`, one folder per resource. The file name is the URL and the method: `viewer/index.get.ts` serves `GET /api/viewer`, `lists/[id].patch.ts` serves `PATCH /api/lists/:id`. Each file is a plain Nuxt `defineEventHandler`. Validate input with h3's `getValidatedQuery`, `getValidatedRouterParams` or `readValidatedBody` and a Zod schema declared in the same file. Invalid input returns 400 before your code runs.

   ```ts
   const querySchema = z.object({ userId: z.string().trim().min(1) })

   export default defineEventHandler(async (event) => {
     const { userId } = await getValidatedQuery(event, data => querySchema.parse(data))
     return useServices().users.viewer(userId)
   })
   ```

   The return type flows through to `$fetch` / `useFetch` on the frontend.
2. **Service method** in `server/services/<Concept>/index.ts`, on a class that extends `Service`. It takes already-parsed input and reads the database through `this.db`. It reaches other services through `this.services`. Register new classes in `server/services/index.ts`.
3. **Expected failures** throw h3's `createError({ status: 404, message: 'Unknown user' })`, imported from `h3`. Anything else thrown is a bug: Nitro returns a 500 and hides the message in production.
4. **Types the frontend also needs** (like `Viewer`) go in `shared/types/<concept>.ts`, which Nuxt auto-imports. Server code imports them explicitly from `#shared/types/<concept>`. If a form needs the same Zod schema as a route, move that schema to `shared/utils/`.
5. **Test** the service next to it (`<concept>.test.ts`) with `useTestDatabase()` and `createService({ db })`. Assert failures with `rejects.toMatchObject({ statusCode: 404 })`.

## Transactions

There are none by default; each statement commits on its own. If one action ever needs several writes to succeed or fail together, wrap them in `this.db.transaction(tx => { … })`. With better-sqlite3 the callback must be **synchronous**, so don't `await` inside it.
