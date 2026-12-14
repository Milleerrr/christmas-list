import { z } from 'zod'
import { claimStatuses } from '#shared/utils/claims'

const paramsSchema = z.object({ id: z.uuid('Unknown wish') })
const bodySchema = z.object({ status: z.enum(claimStatuses).nullable() })

export default defineEventHandler(async event => {
  const actingUserId = getUserId(event)
  const { id: wishId } = await getValidatedRouterParams(event, data =>
    paramsSchema.parse(data)
  )
  const { status } = await readValidatedBody(event, data =>
    bodySchema.parse(data)
  )

  await useServices().wishes.setStatus({ actingUserId, wishId, status })
})
