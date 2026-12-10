import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'

export const DEFAULT_DATABASE_PATH = '.data/christmas-list.sqlite'
export const MIGRATIONS_FOLDER = resolve('server/db/migrations')

export type Db = ReturnType<typeof openDatabase>

/** The database file path from `DATABASE_URL`, or the project-local default. */
export function databasePath(env: NodeJS.ProcessEnv = process.env): string {
  return env.DATABASE_URL || DEFAULT_DATABASE_PATH
}

/** Opens (creating if needed) the SQLite file with WAL mode and foreign keys on. */
export function openDatabase(path: string) {
  mkdirSync(dirname(resolve(path)), { recursive: true })
  const sqlite = new Database(path)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  return drizzle(sqlite)
}

/** Applies every pending Drizzle migration. */
export function migrateDatabase(db: Db, migrationsFolder = MIGRATIONS_FOLDER) {
  migrate(db, { migrationsFolder })
}
