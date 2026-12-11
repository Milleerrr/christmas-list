import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { list } from './list.ts'

export const wish = sqliteTable(
  'wish',
  {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    listId: text('list_id')
      .notNull()
      .references(() => list.id, { onDelete: 'cascade' }),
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
