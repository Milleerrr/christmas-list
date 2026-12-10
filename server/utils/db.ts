import { databasePath, openDatabase, type Db } from '../db/client'

let db: Db | undefined

/**
 * The app's one SQLite connection, opened on first use and shared by every
 * request. SQLite is an in-process file, so there is no pool (ADR-0001).
 */
export function useDb(): Db {
  db ??= openDatabase(databasePath())
  return db
}
