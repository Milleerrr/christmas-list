import { defineConfig } from 'drizzle-kit'
import { env } from './server/env'

export default defineConfig({
  dialect: 'sqlite',
  schema: './shared/db/schema/index.ts',
  out: './shared/db/migrations',
  dbCredentials: {
    url: env().DATABASE_URL
  }
})
