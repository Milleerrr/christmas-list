import { z } from 'zod'
import { claimRoleSchema } from '#shared/utils/claims'

const paramsSchema = z.object({
  id: z.uuid('Unknown wish'),
  role: claimRoleSchema,
  userId: z.string().min(1)
})

export default defineEventHandler(async event => {
  const actingUserId = getUserId(event)
  const {
    id: wishId,
    role,
    userId: claimerId
  } = await getValidatedRouterParams(event, data => paramsSchema.parse(data))

  await useServices().claims.add({
    actingUserId,
    wishIds: [wishId],
    claimerId,
    role
  })
})
