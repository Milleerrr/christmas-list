import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().min(1) })

export default defineEventHandler(async event => {
  const { id } = await getValidatedRouterParams(event, data =>
    paramsSchema.parse(data)
  )

  return useServices().lists.getEligibleClaimersForList(id)
})
