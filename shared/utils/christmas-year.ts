import { z } from 'zod'

/** The **Christmas year** the app opens on. The app is built for Christmas 2026. */
export const CURRENT_CHRISTMAS_YEAR = 2026

/** The current and next Christmas, offered by the year switcher even before anyone has a List. */
export const ALWAYS_OFFERED_YEARS = [CURRENT_CHRISTMAS_YEAR, CURRENT_CHRISTMAS_YEAR + 1]

/** A **Christmas year** sent by the browser, in a query string or a body. */
export const christmasYearSchema = z.coerce.number().int().min(2000).max(2100)
