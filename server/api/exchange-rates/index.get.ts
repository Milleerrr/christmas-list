// Rates move slowly and these are only estimates, so one fetch a day will do.
const getCachedExchangeRates = defineCachedFunction(
  () => useServices().currencies.getExchangeRates(),
  {
    name: 'exchange-rates',
    getKey: () => 'latest',
    maxAge: 60 * 60 * 24,
    swr: false
  }
)

export default defineEventHandler(() => getCachedExchangeRates())
