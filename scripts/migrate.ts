// Runs pending Drizzle migrations against the SQLite file at DATABASE_URL
// (default: .data/christmas-list.sqlite), with WAL mode enabled on it.
import { databasePath, migrateDatabase, openDatabase } from '../server/db/client.ts'

const path = databasePath()
const db = openDatabase(path)
migrateDatabase(db)
const mode = db.$client.pragma('journal_mode', { simple: true })
db.$client.close()
console.log(`Migrated ${path} (journal_mode=${mode})`)
