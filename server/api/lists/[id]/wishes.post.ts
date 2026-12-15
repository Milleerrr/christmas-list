import { newWishSchema } from '#shared/utils/wish'

export default defineEventHandler(async event => {
  const userId = getUserId(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ status: 400, message: 'List ID is required' })
  }

  const fields = await readValidatedBody(event, data =>
    newWishSchema.parse(data)
  )

  return useServices().wishes.add({ userId, listId: id, fields })
})
