import { z } from 'zod'
import { christmasYearSchema } from '#shared/utils/christmas-year'

const bodySchema = z.object({ year: christmasYearSchema })

export default defineEventHandler(async (event) => {
  const ownerId = await requireUserId(event)
  const { year } = await readValidatedBody(event, data => bodySchema.parse(data))
  return useServices().lists.create(ownerId, year)
})
