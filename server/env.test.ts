import { describe, expect, test } from 'vitest'
import { InvalidEnvError, parseEnv } from './env'

const valid = { DATABASE_URL: '.data/test.sqlite' }

describe('parseEnv', () => {
  test('returns the validated environment', () => {
    expect(parseEnv({ DATABASE_URL: ' .data/test.sqlite ' })).toEqual(valid)
  })

  test.each([
    ['unset', {}, 'DATABASE_URL is missing'],
    ['blank', { DATABASE_URL: '  ' }, 'DATABASE_URL is blank']
  ])('refuses a variable that is %s, naming it', (_, source, problem) => {
    expect(() => parseEnv(source)).toThrow(InvalidEnvError)
    expect(() => parseEnv(source)).toThrow(problem)
  })

  test.each([
    ['file:.data/test.sqlite', '.data/test.sqlite'],
    ['file:///tmp/test.sqlite', '/tmp/test.sqlite']
  ])('reads DATABASE_URL=%s as the path %s', (url, path) => {
    expect(parseEnv({ DATABASE_URL: url }).DATABASE_URL).toBe(path)
  })

  test('refuses a DATABASE_URL that is not a SQLite file', () => {
    expect(() => parseEnv({ DATABASE_URL: 'postgres://localhost/db' })).toThrow('DATABASE_URL must be a SQLite file path')
  })
})
