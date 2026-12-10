import { defineConfig } from 'drizzle-kit'
import { env } from './server/env'

export default defineConfig({
  dialect: 'sqlite',
  schema: './server/db/schema/index.ts',
  out: './server/db/migrations',
  dbCredentials: {
    url: env().DATABASE_URL
  }
})
