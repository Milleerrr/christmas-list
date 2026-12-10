import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { user } from './auth.ts'

/** A **List**: one **User**'s wishes for one **Christmas year**. One per owner per year. */
export const list = sqliteTable(
  'list',
  {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    year: integer('year').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull()
  },
  table => [uniqueIndex('list_owner_year_idx').on(table.ownerId, table.year)]
)

export type SelectList = typeof list.$inferSelect
