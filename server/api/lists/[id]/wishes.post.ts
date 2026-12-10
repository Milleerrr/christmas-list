import { z } from 'zod'
import { newWishSchema } from '#shared/utils/wish'

const paramsSchema = z.object({ id: z.string().min(1) })

export default defineEventHandler(async (event) => {
  const userId = await requireUserId(event)
  const { id } = await getValidatedRouterParams(event, data => paramsSchema.parse(data))
  const fields = await readValidatedBody(event, data => newWishSchema.parse(data))
  return useServices().wishes.add(userId, id, fields)
})
