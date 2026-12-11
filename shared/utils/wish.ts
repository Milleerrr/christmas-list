import { z } from 'zod'

const optionalText = (max: number) =>
  z.string().trim().max(max).transform(value => value || null).nullable()

const link = z
  .string()
  .trim()
  .max(2000)
  .transform(value => (value && !/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? `https://${value}` : value || null))
  .pipe(z.url({ protocol: /^https?$/, message: 'Enter a web address' }).nullable())
  .nullable()

const fields = {
  title: z.string().trim().min(1, 'A wish needs a title').max(200),
  link,
  size: optionalText(100),
  colour: optionalText(100),
  quantity: optionalText(100),
  notes: optionalText(2000)
}

export const newWishSchema = z.object(fields).partial().required({ title: true })

export const wishChangesSchema = z
  .object(fields)
  .partial()
  .refine(changes => Object.keys(changes).length > 0, 'Change at least one field')
