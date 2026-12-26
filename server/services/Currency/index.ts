import { createError } from 'h3'
import { z } from 'zod'
import type { ExchangeRate } from '#shared/types/currency'
import type { Currency } from '#shared/utils/cost'
import { Service } from '../Service'

const frankfurterRateUrl = 'https://api.frankfurter.dev/v2/rate'

const frankfurterResponseSchema = z.object({ rate: z.number().positive() })

const exchangeRateError = (reason: string, cause?: unknown) =>
  createError({
    status: 502,
    message: `Exchange rates are unavailable: ${reason}`,
    cause
  })

export class CurrencyService extends Service {
  async getExchangeRate({
    from,
    to
  }: {
    from: Currency
    to: Currency
  }): Promise<ExchangeRate> {
    const response = await fetch(`${frankfurterRateUrl}/${from}/${to}`, {
      signal: AbortSignal.timeout(5000)
    }).catch((cause: unknown) => {
      throw exchangeRateError('Frankfurter could not be reached', cause)
    })
    if (!response.ok)
      throw exchangeRateError(`Frankfurter answered ${response.status}`)

    const body: unknown = await response.json().catch((cause: unknown) => {
      throw exchangeRateError('Frankfurter did not send valid JSON', cause)
    })

    const result = frankfurterResponseSchema.safeParse(body)
    if (!result.success)
      throw exchangeRateError('Frankfurter sent no valid rate', result.error)

    return result.data
  }
}
