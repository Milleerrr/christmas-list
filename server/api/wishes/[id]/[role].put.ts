import { z } from 'zod'
import { claimRoleSchema } from '#shared/utils/claims'

const paramsSchema = z.object({
  id: z.uuid('Unknown wish'),
  role: claimRoleSchema
})

const bodySchema = z.object({
  userIds: z.array(z.string().min(1)).max(500)
})

export default defineEventHandler(async (event) => {
  const actorId = getUserId(event)
  const { id: wishId, role } = await getValidatedRouterParams(event, data => paramsSchema.parse(data))
  const { userIds } = await readValidatedBody(event, data => bodySchema.parse(data))

  return useServices().wishes.setClaimers({ actorId, wishId, role, userIds })
})
