import type { Currency } from '../utils/cost'

/** How much of each currency one pound buys. */
export type ExchangeRates = Record<Currency, number>
