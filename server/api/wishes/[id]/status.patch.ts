import { z } from 'zod'
import { claimStatusSchema } from '#shared/utils/claims'

const paramsSchema = z.object({ id: z.uuid('Unknown wish') })
const bodySchema = z.object({ status: z.enum(claimStatusSchema).nullable() })

export default defineEventHandler(async (event) => {
  const actorId = getUserId(event)
  const { id: wishId } = await getValidatedRouterParams(event, data => paramsSchema.parse(data))
  const { status } = await readValidatedBody(event, data => bodySchema.parse(data))

  return useServices().wishes.setStatus({ actorId, wishId, status })
})
