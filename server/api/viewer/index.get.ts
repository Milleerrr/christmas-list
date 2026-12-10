import { z } from 'zod'

const querySchema = z.object({
  userId: z.string().trim().min(1)
})

// Temporary: the viewer comes from the query until sign-in exists.
export default defineEventHandler(async (event) => {
  const { userId } = await getValidatedQuery(event, data => querySchema.parse(data))

  return useServices().users.viewer(userId)
})
