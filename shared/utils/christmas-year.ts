import { z } from 'zod'

/** The **Christmas year** the app opens on. The app is built for Christmas 2026. */
export const CURRENT_CHRISTMAS_YEAR = 2026

/** The current and next Christmas, offered by the year switcher even before anyone has a List. */
export const ALWAYS_OFFERED_YEARS = [CURRENT_CHRISTMAS_YEAR, CURRENT_CHRISTMAS_YEAR + 1]

/** A **Christmas year** in a JSON body. */
export const christmasYearSchema = z.number().int().min(2000).max(2100)

/** A **Christmas year** in a query string: four digits, nothing else. */
export const christmasYearQuerySchema = z.string().regex(/^\d{4}$/).transform(Number).pipe(christmasYearSchema)
