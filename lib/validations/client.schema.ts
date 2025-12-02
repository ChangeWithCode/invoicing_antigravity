import { z } from 'zod'

/**
 * Client validation schemas
 */

export const createClientSchema = z.object({
    name: z.string().min(1, 'Client name is required').max(255, 'Name is too long'),
    email: z.string().email('Invalid email address').nullable().optional(),
    address: z.string().max(500, 'Address is too long').nullable().optional(),
    currency: z.enum(['USD', 'EUR', 'GBP', 'CAD', 'AUD']).default('USD'),
})

export const updateClientSchema = createClientSchema.partial().extend({
    id: z.string().uuid('Invalid client ID'),
})

export type CreateClientSchema = z.infer<typeof createClientSchema>
export type UpdateClientSchema = z.infer<typeof updateClientSchema>
