// Runs pending Drizzle migrations against the SQLite file at DATABASE_URL
// with WAL mode enabled on it. Fails if the environment is invalid.
import { migrateDatabase, openDatabase } from '../server/db/client.ts'
import { env } from '../server/env.ts'

const path = env().DATABASE_URL
const db = openDatabase(path)
migrateDatabase(db)
const mode = db.$client.pragma('journal_mode', { simple: true })
db.$client.close()
console.log(`Migrated ${path} (journal_mode=${String(mode)})`)
