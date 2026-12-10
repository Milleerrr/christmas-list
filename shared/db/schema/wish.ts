import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { list } from './list.ts'

/**
 * A **Wish**: one thing a **List owner** has asked for. Only the title is
 * required. Quantity is a label stored as written, never a number of **Claim**s.
 */
export const wish = sqliteTable(
  'wish',
  {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    listId: text('list_id')
      .notNull()
      .references(() => list.id, { onDelete: 'cascade' }),
    // Insertion order. Timestamps can tie within a millisecond, so order comes from here.
    position: integer('position').notNull(),
    title: text('title').notNull(),
    link: text('link'),
    size: text('size'),
    colour: text('colour'),
    quantity: text('quantity'),
    notes: text('notes'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull()
  },
  table => [index('wish_list_position_idx').on(table.listId, table.position)]
)

export type SelectWish = typeof wish.$inferSelect
