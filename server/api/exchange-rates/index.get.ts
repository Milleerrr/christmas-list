import { z } from 'zod'
import { CURRENCIES, type Currency } from '#shared/utils/cost'

const querySchema = z.object({
  from: z.enum(CURRENCIES),
  to: z.enum(CURRENCIES)
})

// Rates move slowly and these are only estimates, so one fetch a day will do.
const getCachedExchangeRate = defineCachedFunction(
  (from: Currency, to: Currency) =>
    useServices().currencies.getExchangeRate({ from, to }),
  {
    name: 'exchange-rate',
    getKey: (from: Currency, to: Currency) => `${from}-${to}`,
    maxAge: 60 * 60 * 24,
    swr: false
  }
)

export default defineEventHandler(async event => {
  const { from, to } = await getValidatedQuery(event, data =>
    querySchema.parse(data)
  )
  return getCachedExchangeRate(from, to)
})
