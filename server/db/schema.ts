import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Portable column types only (ADR-0001): text ids, integer timestamps,
// integer booleans. The `user` table follows Better Auth's SQLite shape so
// the auth tickets can adopt it without a rename.
export const user = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  image: text('image'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date())
})
