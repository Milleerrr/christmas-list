import { z } from 'zod'
import { wishChangesSchema } from '#shared/utils/wish'

const paramsSchema = z.object({ id: z.string().min(1) })

export default defineEventHandler(async (event) => {
  const userId = await requireUserId(event)
  const { id } = await getValidatedRouterParams(event, data => paramsSchema.parse(data))
  const changes = await readValidatedBody(event, data => wishChangesSchema.parse(data))
  return useServices().wishes.edit(userId, id, changes)
})
