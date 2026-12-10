import { defineConfig } from 'drizzle-kit'
import { databasePath } from './server/db/client'

export default defineConfig({
  dialect: 'sqlite',
  schema: './server/db/schema.ts',
  out: './server/db/migrations',
  dbCredentials: {
    url: databasePath()
  }
})
