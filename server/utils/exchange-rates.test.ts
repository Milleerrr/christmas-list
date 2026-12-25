import { afterEach, describe, expect, test, vi } from 'vitest'
import { fetchExchangeRates } from './exchange-rates'

const respondWith = (body: unknown, status = 200) =>
  vi.stubGlobal('fetch', () => Promise.resolve(Response.json(body, { status })))

const rate = (quote: string, rate: number) => ({
  date: '2026-12-24',
  base: 'GBP',
  quote,
  rate
})

afterEach(() => vi.unstubAllGlobals())

describe('fetchExchangeRates', () => {
  test('returns how much of each currency one pound buys', async () => {
    respondWith([rate('EUR', 1.2), rate('USD', 1.25)])

    await expect(fetchExchangeRates()).resolves.toEqual({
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

    await expect(fetchExchangeRates()).rejects.toMatchObject({
      statusCode: 502
    })
  })

  test('refuses when Frankfurter cannot be reached', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')))

    await expect(fetchExchangeRates()).rejects.toMatchObject({
      statusCode: 502
    })
  })
})
