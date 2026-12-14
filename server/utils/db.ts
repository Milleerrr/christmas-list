import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { relations } from '../../shared/db/schema/relations.ts'
import { env } from '../env.ts'

const MIGRATIONS_FOLDER = fileURLToPath(
  new URL('../../shared/db/migrations', import.meta.url)
)

export type Db = ReturnType<typeof openDatabase>

let db: Db | undefined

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

  return drizzle({ client: sqlite, relations })
}

export function migrateDatabase(
  database: Db,
  migrationsFolder = MIGRATIONS_FOLDER
) {
  migrate(database, { migrationsFolder })
}

export function getDb(): Db {
  db ??= openDatabase(env().DATABASE_URL)
  return db
}
