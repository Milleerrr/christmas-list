import { sql } from 'drizzle-orm'
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex
} from 'drizzle-orm/sqlite-core'
import { user } from './auth.ts'
import { wish } from './wish.ts'
import { claimRoles } from '../../utils/claims.ts'

export const claim = sqliteTable(
  'claim',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    wishId: text('wish_id')
      .notNull()
      .references(() => wish.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    role: text('role', { enum: claimRoles }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull()
  },
  table => [
    uniqueIndex('claim_wish_user_role_idx').on(
      table.wishId,
      table.userId,
      table.role
    ),
    index('claim_user_idx').on(table.userId)
  ]
)

export type SelectClaim = typeof claim.$inferSelect
