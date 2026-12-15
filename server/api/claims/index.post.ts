import { z } from 'zod'
import { claimRoleSchema } from '#shared/utils/claims'

const bodySchema = z.object({
  wishIds: z.array(z.uuid('Unknown wish')).min(1).max(500),
  role: claimRoleSchema
})

export default defineEventHandler(async event => {
  const userId = getUserId(event)
  const { wishIds, role } = await readValidatedBody(event, data =>
    bodySchema.parse(data)
  )

  await useServices().claims.add({
    actingUserId: userId,
    wishIds,
    claimerId: userId,
    role
  })
})
