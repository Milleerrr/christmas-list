import { createError } from 'h3'
import { z } from 'zod'
import type { ExchangeRates } from '#shared/types/currency'
import { Service } from '../Service'

const ratesUrl = 'https://api.frankfurter.dev/v2/rates?base=GBP&quotes=USD,EUR'

const rateSchema = z.object({ quote: z.string(), rate: z.number().positive() })

const responseSchema = z
  .array(rateSchema)
  .transform(rates =>
    Object.fromEntries(rates.map(({ quote, rate }) => [quote, rate]))
  )
  .pipe(z.object({ USD: z.number(), EUR: z.number() }))

export class CurrencyService extends Service {
  async getExchangeRates(): Promise<ExchangeRates> {
    try {
      const response = await fetch(ratesUrl, {
        signal: AbortSignal.timeout(5000)
      })
      if (!response.ok) throw new Error(`Frankfurter said ${response.status}`)

      return { GBP: 1, ...responseSchema.parse(await response.json()) }
    } catch (cause) {
      throw createError({
        status: 502,
        message: 'Exchange rates are unavailable',
        cause
      })
    }
  }
}
