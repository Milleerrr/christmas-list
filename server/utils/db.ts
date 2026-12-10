import { openDatabase, type Db } from '../db/client'
import { env } from '../env'

let db: Db | undefined

/**
 * The app's one SQLite connection, opened on first use and shared by every
 * request. SQLite is an in-process file, so there is no pool (ADR-0001).
 */
export function useDb(): Db {
  db ??= openDatabase(env().DATABASE_URL)
  return db
}
