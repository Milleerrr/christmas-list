import { z } from 'zod'
import { CURRENCIES, type Currency } from '#shared/utils/cost'
import { exchangeRateMaxAgeSeconds } from '#shared/utils/exchangeRate'

const querySchema = z.object({
  from: z.enum(CURRENCIES),
  to: z.enum(CURRENCIES)
})

const getCachedExchangeRate = defineCachedFunction(
  (from: Currency, to: Currency) =>
    useServices().currencies.getExchangeRate({ from, to }),
  {
    name: 'exchange-rate',
    getKey: (from: Currency, to: Currency) => `${from}-${to}`,
    maxAge: exchangeRateMaxAgeSeconds,
    swr: false
  }
)

export default defineEventHandler(async event => {
  const { from, to } = await getValidatedQuery(event, data =>
    querySchema.parse(data)
  )
  return getCachedExchangeRate(from, to)
})
