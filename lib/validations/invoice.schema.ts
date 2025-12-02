import { z } from 'zod'

/**
 * Invoice validation schemas
 */

export const createInvoiceSchema = z.object({
    client_id: z.string().uuid('Invalid client ID'),
    issue_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
    due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)').optional(),
    status: z.enum(['draft', 'sent', 'paid']).default('draft'),
    items: z.array(z.object({
        description: z.string().min(1, 'Item description is required').max(500, 'Description is too long'),
        quantity: z.number().positive('Quantity must be positive'),
        unit_price: z.number().nonnegative('Unit price cannot be negative'),
    })).optional(),
}).refine(
    (data) => {
        if (data.due_date && data.issue_date) {
            return new Date(data.due_date) >= new Date(data.issue_date)
        }
        return true
    },
    {
        message: 'Due date must be after issue date',
        path: ['due_date'],
    }
)

export const updateInvoiceStatusSchema = z.object({
    id: z.string().uuid('Invalid invoice ID'),
    status: z.enum(['draft', 'sent', 'paid']),
})

export type CreateInvoiceSchema = z.infer<typeof createInvoiceSchema>
export type UpdateInvoiceStatusSchema = z.infer<typeof updateInvoiceStatusSchema>

/**
 * Invoice Item validation schemas
 */

export const createInvoiceItemSchema = z.object({
    invoice_id: z.string().uuid('Invalid invoice ID'),
    description: z.string().min(1, 'Item description is required').max(500, 'Description is too long'),
    quantity: z.number().positive('Quantity must be positive'),
    unit_price: z.number().nonnegative('Unit price cannot be negative'),
})

export type CreateInvoiceItemSchema = z.infer<typeof createInvoiceItemSchema>
