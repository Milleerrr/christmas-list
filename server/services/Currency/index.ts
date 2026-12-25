import { createError } from 'h3'
import { z } from 'zod'
import type { ExchangeRate } from '#shared/types/currency'
import type { Currency } from '#shared/utils/cost'
import { Service } from '../Service'

const frankfurterRateUrl = 'https://api.frankfurter.dev/v2/rate'

const frankfurterResponseSchema = z.object({ rate: z.number().positive() })

export class CurrencyService extends Service {
  async getExchangeRate({
    from,
    to
  }: {
    from: Currency
    to: Currency
  }): Promise<ExchangeRate> {
    try {
      const response = await fetch(`${frankfurterRateUrl}/${from}/${to}`, {
        signal: AbortSignal.timeout(5000)
      })
      if (!response.ok) throw new Error(`Frankfurter said ${response.status}`)

      return frankfurterResponseSchema.parse(await response.json())
    } catch (cause) {
      throw createError({
        status: 502,
        message: 'Exchange rates are unavailable',
        cause
      })
    }
  }
}
