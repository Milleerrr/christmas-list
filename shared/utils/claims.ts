import { z } from 'zod'

export const claimStatusSchema = ['purchased', 'delivered'] as const

export const claimRoles = ['buyer', 'gifter'] as const

export const claimRoleSchema = z.enum(claimRoles, 'Unknown role')
