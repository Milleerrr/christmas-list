import { z } from 'zod'
import { CURRENCIES } from './cost'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform(value => value || null)
    .nullable()

const link = z
  .string()
  .trim()
  .max(2000)
  .transform(value =>
    value && !/^[a-z][a-z\d+.-]*:\/\//i.test(value)
      ? `https://${value}`
      : value || null
  )
  .pipe(
    z.url({ protocol: /^https?$/, message: 'Enter a web address' }).nullable()
  )
  .nullable()

const fields = {
  item: z.string().trim().min(1, 'A wish needs a name').max(200),
  link,
  costInMinorUnits: z.number().int().min(0).nullable(),
  costCurrency: z.enum(CURRENCIES, 'Unknown currency'),
  notes: optionalText(2000)
}

export const newWishSchema = z.object(fields).partial().required({ item: true })

export const wishChangesSchema = z
  .object(fields)
  .partial()
  .refine(
    changes => Object.keys(changes).length > 0,
    'Change at least one field'
  )
