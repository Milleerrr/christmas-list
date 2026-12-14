import { z } from 'zod'
import { christmasYearSchema } from '#shared/utils/christmas-year'

const querySchema = z.object({ year: christmasYearSchema })

export default defineEventHandler(async event => {
  const viewerId = getUserId(event)
  const { year } = await getValidatedQuery(event, data =>
    querySchema.parse(data)
  )
  return useServices().lists.getListSummariesForYear({ viewerId, year })
})
