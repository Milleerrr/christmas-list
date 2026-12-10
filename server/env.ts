import { fileURLToPath } from 'node:url'
import { z } from 'zod'

/** A variable that must be set to a non-blank value. There are no defaults. */
const required = () => z.string({ error: 'is missing' }).trim().min(1, 'is blank')

/**
 * `DATABASE_URL` as a SQLite file path. Accepts a plain path or a `file:` URL;
 * any other scheme (e.g. `postgres://`) is refused.
 */
const sqliteFilePath = required().transform((value, ctx) => {
  if (value.startsWith('file://')) return fileURLToPath(value)
  if (value.startsWith('file:')) return value.slice('file:'.length)
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    ctx.addIssue({ code: 'custom', message: `must be a SQLite file path, got: ${value}` })
    return z.NEVER
  }
  return value
})

/** Every environment variable the server and scripts read. Add new ones here. */
const schema = z.object({
  DATABASE_URL: sqliteFilePath
})

export type Env = z.infer<typeof schema>

export class InvalidEnvError extends Error {
  readonly problems: string[]

  constructor(problems: string[]) {
    super(`Invalid environment. Fix .env (see .env.example):\n${problems.map(p => `  - ${p}`).join('\n')}`)
    this.name = 'InvalidEnvError'
    this.problems = problems
  }
}

/** Validates `source`, reporting every problem at once. */
export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const result = schema.safeParse(source)
  if (result.success) return result.data
  throw new InvalidEnvError(result.error.issues.map(issue => `${issue.path.join('.')} ${issue.message}`))
}

let cached: Env | undefined

/**
 * The validated environment. The first call checks `process.env` and throws
 * `InvalidEnvError` if anything is wrong; the server does this at boot
 * (`server/plugins/env.ts`) and scripts do it on their first read.
 */
export function env(): Env {
  cached ??= parseEnv(process.env)
  return cached
}
