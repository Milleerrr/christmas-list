import { z } from 'zod'
import { christmasYearQuerySchema } from '#shared/utils/christmas-year'

const querySchema = z.object({ year: christmasYearQuerySchema })

export default defineEventHandler(async (event) => {
  const viewerId = await requireUserId(event)
  const { year } = await getValidatedQuery(event, data => querySchema.parse(data))
  return useServices().lists.people(viewerId, year)
})
