import type { SelectUser } from '../db/schema'

/** The signed-in **User**, as `GET /api/viewer` returns them. */
export type Viewer = Pick<SelectUser, 'id' | 'name' | 'image' | 'email'>

/** A **User** as other people see them: their **Display name** and picture, never their email. */
export type Person = Pick<SelectUser, 'id' | 'name' | 'image'>
