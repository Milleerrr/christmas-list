import { afterEach, describe, expect, test, vi } from 'vitest'
import { useTestDatabase } from '../useTestDatabase'

const testDb = useTestDatabase()

const getEuroToPoundRate = () =>
  testDb.services.currencies.getExchangeRate({ from: 'EUR', to: 'GBP' })

const respondWith = (body: unknown, status = 200) => {
  const fetch = vi.fn(() => Promise.resolve(Response.json(body, { status })))
  vi.stubGlobal('fetch', fetch)
  return fetch
}

afterEach(() => vi.unstubAllGlobals())

describe('getExchangeRate', () => {
  test('returns how much one unit of a currency buys of another', async () => {
    const fetch = respondWith({ base: 'EUR', quote: 'GBP', rate: 0.84 })

    await expect(getEuroToPoundRate()).resolves.toEqual({ rate: 0.84 })
    expect(fetch).toHaveBeenCalledWith(
      'https://api.frankfurter.dev/v2/rate/EUR/GBP',
      expect.anything()
    )
  })

  test.each([
    ['an error', { message: 'broken' }, 500],
    ['no rate', { base: 'EUR', quote: 'GBP' }, 200]
  ])('refuses a response with %s', async (_, body, status) => {
    respondWith(body, status)

    await expect(getEuroToPoundRate()).rejects.toMatchObject({
      statusCode: 502
    })
  })

  test('refuses when Frankfurter cannot be reached', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')))

    await expect(getEuroToPoundRate()).rejects.toMatchObject({
      statusCode: 502
    })
  })
})
