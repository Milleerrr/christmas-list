import { z } from 'zod'

const paramsSchema = z.object({ id: z.string().min(1) })

export default defineEventHandler(async (event) => {
  const viewerId = await requireUserId(event)
  const { id } = await getValidatedRouterParams(event, data => paramsSchema.parse(data))
  return useServices().lists.read(viewerId, id)
})
