# Services

Business logic lives here, one folder per domain concept (`User/`, later `List/`, `Wish/`, `Claim/`). API routes stay thin: validate, call a service, return.

## Adding an action

1. **Route** in `server/api/<resource>/`, one folder per resource. The file name is the URL and the method: `years/index.get.ts` serves `GET /api/years`, `lists/[id].patch.ts` serves `PATCH /api/lists/:id`. Each file is a plain Nuxt `defineEventHandler`. Validate input with h3's `getValidatedQuery`, `getValidatedRouterParams` or `readValidatedBody` and a Zod schema declared in the same file. Invalid input returns 400 before your code runs.

   ```ts
   const paramsSchema = z.object({ id: z.string().min(1) })

   export default defineEventHandler(async event => {
     const { id } = await getValidatedRouterParams(event, data =>
       paramsSchema.parse(data)
     )
     return useServices().lists.getEligibleClaimersForList(id)
   })
   ```

   The return type flows through to `$api` / `useApi` on the frontend.

2. **Service method** in `server/services/<Concept>/index.ts`, on a class that extends `Service`. It takes already-parsed input and reads the database through `this.db`. It reaches other services through `this.services`. Register new classes in `server/services/index.ts`.
3. **Expected failures** throw h3's `createError({ status: 404, message: 'Unknown user' })`, imported from `h3`. Anything else thrown is a bug: Nitro returns a 500 and hides the message in production.
4. **Response type** in `shared/types/<concept>.ts`, derived from the row type with `Pick` (see [Types](#types)). Annotate the service method with it. If a form needs the same Zod schema as a route, move that schema to `shared/utils/`.
5. **Test** the service next to it (`<concept>.test.ts`) with `useTestDatabase()` and `createService({ db })`. Assert failures with `rejects.toMatchObject({ statusCode: 404 })`.

6. **Frontend** calls the route with `useApi('/api/<resource>')` or `useNuxtApp().$api`, never plain `useFetch` or `$fetch`: they show the sign-in page when the session has ended (`app/plugins/api.ts`). Nitro infers the response type from the route, so a page needs no type import. Import the shared type only to name it, for example in a component's props.

## Endpoints for one Christmas year

The year is always the `year` in the request's query, for every method. A new endpoint needs two things:

1. **Route**: `const year = await getChristmasYear(event)`. It returns a year that is ready to use, or refuses the request with a 400 if the year is not a number or not available.
2. **Frontend**: pass the selected year in the query. `useApi` fetches again when it changes.

   ```ts
   const year = useSelectedChristmasYear()
   const { data } = await useApi('/api/<resource>', { query: { year } })
   ```

   With `$api`, pass `query: { year: year.value }`.

Routes that take an id (a list, a wish) don't need the year.

## Types

There are two kinds, and the second is built from the first:

- **Row types** sit next to their table in `shared/db/schema/`: `export type SelectUser = typeof user.$inferSelect`. Add `InsertUser` (`$inferInsert`) when something needs it.
- **Response types** say what a route returns. They live in `shared/types/<concept>.ts` and pick from a row type, so a column's type changes in one place:

  ```ts
  export type UserSummary = Pick<SelectUser, 'id' | 'name' | 'image'>
  ```

  Pick only what the page needs. Never send a whole row, since some columns are private. To add or reshape a field, extend the picked type: `Pick<SelectList, 'id' | 'year'> & { ownerName: string }`.

The service selects the same columns, so the row it reads is the response with no mapping:

```ts
async getUsersByIds(userIds: string[]): Promise<UserSummary[]> {
  if (userIds.length === 0) return []

  return this.db.query.user.findMany({
    columns: { id: true, name: true, image: true },
    where: { id: { in: userIds } }
  })
}
```

If the two lists of columns drift, `return row` stops compiling. `db.query.<table>` covers reads. Writes, joins you shape yourself, and aggregates use `this.db.insert(…)`, `this.db.update(…)` and `this.db.select(…).from(…)`.

Files in `shared/` never import from `app/` or `server/`. `shared/db/` holds the schema and migrations. The connection (`server/utils/db.ts`) stays server-only.

## Transactions

There are none by default; each statement commits on its own. If one action ever needs several writes to succeed or fail together, wrap them in `this.db.transaction(tx => { … })`. With better-sqlite3 the callback must be **synchronous**, so don't `await` inside it.
