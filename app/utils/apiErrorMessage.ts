import * as z from 'zod'

const apiErrorDataSchema = z.object({ message: z.string() })

export const toApiError = (error: unknown) => createError(error ?? {})

export const apiErrorMessage = (error: unknown) => {
  const data = apiErrorDataSchema.safeParse(toApiError(error).data)
  return data.success ? data.data.message : 'Please try again'
}
