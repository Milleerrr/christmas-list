import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'

export const DEFAULT_DATABASE_PATH = '.data/christmas-list.sqlite'
export const MIGRATIONS_FOLDER = fileURLToPath(new URL('./migrations', import.meta.url))

export type Db = ReturnType<typeof openDatabase>

/**
 * The SQLite file path from `DATABASE_URL`, or the project-local default.
 * Accepts a plain path or a `file:` URL; any other scheme is refused.
 */
export function databasePath(env: NodeJS.ProcessEnv = process.env): string {
  const value = env.DATABASE_URL?.trim()
  if (!value) return DEFAULT_DATABASE_PATH
  if (value.startsWith('file:')) return value.startsWith('file://') ? fileURLToPath(value) : value.slice('file:'.length)
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    throw new Error(`DATABASE_URL must be a SQLite file path, got: ${value}`)
  }
  return value
}

/**
 * Opens (creating if needed) the SQLite file with WAL mode and foreign keys on.
 * A write that finds the file locked waits up to 5s before failing.
 */
export function openDatabase(path: string) {
  mkdirSync(dirname(resolve(path)), { recursive: true })
  const sqlite = new Database(path)
  try {
    sqlite.pragma('journal_mode = WAL')
    sqlite.pragma('foreign_keys = ON')
    sqlite.pragma('busy_timeout = 5000')
  } catch (error) {
    sqlite.close()
    throw error
  }
  return drizzle(sqlite)
}

/** Applies every pending Drizzle migration. */
export function migrateDatabase(db: Db, migrationsFolder = MIGRATIONS_FOLDER) {
  migrate(db, { migrationsFolder })
}
