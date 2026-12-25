import type { H3Event } from 'h3'
import { z } from 'zod'
import { christmasYearSchema } from '#shared/utils/christmas-year'
import { useServices } from './services'

const querySchema = z.object({ year: christmasYearSchema })

export async function getChristmasYear(event: H3Event): Promise<number> {
  const { year } = await getValidatedQuery(event, data =>
    querySchema.parse(data)
  )
  await useServices().lists.ensureYearIsAvailable(year)

  return year
}
