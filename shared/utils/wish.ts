import { z } from 'zod'

/** An optional **Wish** field: trimmed, and cleared to `null` when left blank. */
const optionalText = (max: number) =>
  z.string().trim().max(max).transform(value => value || null).nullable()

/**
 * A link on a **Wish**. A bare `shop.example/socks` gets `https://`. Only web
 * links are accepted, since the **List** renders it as a clickable link.
 */
const link = z
  .string()
  .trim()
  .max(2000)
  // Only `scheme://` counts as a scheme, so `shop.example:8080/socks` still gets `https://`.
  .transform(value => (value && !/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? `https://${value}` : value || null))
  .pipe(z.url({ protocol: /^https?$/, message: 'Enter a web address' }).nullable())
  .nullable()

/** Everything the **List owner** writes on a **Wish**. Quantity is a label, kept as written. */
const fields = {
  title: z.string().trim().min(1, 'A wish needs a title').max(200),
  link,
  size: optionalText(100),
  colour: optionalText(100),
  quantity: optionalText(100),
  notes: optionalText(2000)
}

/** A new **Wish**: a title, and any of the optional fields. */
export const newWishSchema = z.object(fields).partial().required({ title: true })

/** An edit to a **Wish**: any of its fields, at least one. */
export const wishChangesSchema = z
  .object(fields)
  .partial()
  .refine(changes => Object.keys(changes).length > 0, 'Change at least one field')
