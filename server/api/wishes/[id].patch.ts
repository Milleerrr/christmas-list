import { wishChangesSchema } from '#shared/utils/wish'

export default defineEventHandler(async (event) => {
  const userId = await requireUserId(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ status: 400, message: 'Wish ID is required' })
  }

  const changes = await readValidatedBody(event, data => wishChangesSchema.parse(data))
  return useServices().wishes.edit(userId, id, changes)
})
