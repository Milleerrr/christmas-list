import { afterEach, describe, expect, test, vi } from 'vitest'
import { useTestDatabase } from '../useTestDatabase'

const testDb = useTestDatabase()

const getExchangeRates = () => testDb.services.currencies.getExchangeRates()

const respondWith = (body: unknown, status = 200) =>
  vi.stubGlobal('fetch', () => Promise.resolve(Response.json(body, { status })))

const rate = (quote: string, rate: number) => ({
  date: '2026-12-24',
  base: 'GBP',
  quote,
  rate
})

afterEach(() => vi.unstubAllGlobals())

describe('getExchangeRates', () => {
  test('returns how much of each currency one pound buys', async () => {
    respondWith([rate('EUR', 1.2), rate('USD', 1.25)])

    await expect(getExchangeRates()).resolves.toEqual({
      GBP: 1,
      USD: 1.25,
      EUR: 1.2
    })
  })

  test.each([
    ['an error', { message: 'broken' }, 500],
    ['a currency missing', [rate('USD', 1.25)], 200]
  ])('refuses a response with %s', async (_, body, status) => {
    respondWith(body, status)

    await expect(getExchangeRates()).rejects.toMatchObject({
      statusCode: 502
    })
  })

  test('refuses when Frankfurter cannot be reached', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')))

    await expect(getExchangeRates()).rejects.toMatchObject({
      statusCode: 502
    })
  })
})
