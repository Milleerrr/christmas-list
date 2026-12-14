import { describe, expect, test } from 'vitest'
import { InvalidEnvError, parseEnv } from './env'

const valid = {
  DATABASE_URL: '.data/test.sqlite',
  BETTER_AUTH_SECRET: 'x'.repeat(32),
  BETTER_AUTH_URL: 'http://localhost:3000',
  GOOGLE_CLIENT_ID: 'google-id',
  GOOGLE_CLIENT_SECRET: 'google-secret'
}

describe('parseEnv', () => {
  test('returns the validated environment', () => {
    expect(parseEnv({ ...valid, DATABASE_URL: ' .data/test.sqlite ' })).toEqual(
      valid
    )
  })

  test.each([
    ['unset', { ...valid, DATABASE_URL: undefined }, 'DATABASE_URL is missing'],
    ['blank', { ...valid, DATABASE_URL: '  ' }, 'DATABASE_URL is blank'],
    [
      'unset',
      { ...valid, BETTER_AUTH_SECRET: undefined },
      'BETTER_AUTH_SECRET is missing'
    ]
  ])('refuses a variable that is %s, naming it', (_, source, problem) => {
    expect(() => parseEnv(source)).toThrow(InvalidEnvError)
    expect(() => parseEnv(source)).toThrow(problem)
  })

  test.each([
    ['file:.data/test.sqlite', '.data/test.sqlite'],
    ['file:///tmp/test.sqlite', '/tmp/test.sqlite']
  ])('reads DATABASE_URL=%s as the path %s', (url, path) => {
    expect(parseEnv({ ...valid, DATABASE_URL: url }).DATABASE_URL).toBe(path)
  })

  test('refuses a DATABASE_URL that is not a SQLite file', () => {
    expect(() =>
      parseEnv({ ...valid, DATABASE_URL: 'postgres://localhost/db' })
    ).toThrow('DATABASE_URL must be a SQLite file path')
  })

  test('refuses a BETTER_AUTH_SECRET shorter than 32 characters', () => {
    expect(() => parseEnv({ ...valid, BETTER_AUTH_SECRET: 'short' })).toThrow(
      'BETTER_AUTH_SECRET must be at least 32 characters'
    )
  })

  test('refuses a BETTER_AUTH_URL that is not a URL', () => {
    expect(() => parseEnv({ ...valid, BETTER_AUTH_URL: 'localhost' })).toThrow(
      'BETTER_AUTH_URL must be a URL'
    )
  })
})
