import { fileURLToPath } from 'node:url'
import { z } from 'zod'

const required = () =>
  z.string({ error: 'is missing' }).trim().min(1, 'is blank')

const sqliteFilePath = required().transform((value, ctx) => {
  if (value.startsWith('file://')) return fileURLToPath(value)
  if (value.startsWith('file:')) return value.slice('file:'.length)
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    ctx.addIssue({
      code: 'custom',
      message: `must be a SQLite file path, got: ${value}`
    })
    return z.NEVER
  }
  return value
})

const schema = z.object({
  DATABASE_URL: sqliteFilePath,
  BETTER_AUTH_SECRET: required().min(32, 'must be at least 32 characters'),
  BETTER_AUTH_URL: required().pipe(z.url({ error: 'must be a URL' })),
  GOOGLE_CLIENT_ID: required(),
  GOOGLE_CLIENT_SECRET: required()
})

export type Env = z.infer<typeof schema>

export class InvalidEnvError extends Error {
  readonly problems: string[]

  constructor(problems: string[]) {
    super(
      `Invalid environment. Fix .env (see .env.example):\n${problems.map(p => `  - ${p}`).join('\n')}`
    )
    this.name = 'InvalidEnvError'
    this.problems = problems
  }
}

export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const result = schema.safeParse(source)
  if (result.success) return result.data
  throw new InvalidEnvError(
    result.error.issues.map(issue => `${issue.path.join('.')} ${issue.message}`)
  )
}

let cached: Env | undefined

export function env(): Env {
  cached ??= parseEnv(process.env)
  return cached
}
