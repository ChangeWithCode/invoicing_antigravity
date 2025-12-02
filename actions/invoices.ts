'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { InvoiceRepository } from '@/lib/db/repositories/invoice.repository'
import { createInvoiceSchema, updateInvoiceStatusSchema, createInvoiceItemSchema } from '@/lib/validations/invoice.schema'
import { logger } from '@/lib/logger'
import { ValidationError, success, failure, Result, getErrorMessage } from '@/lib/errors'
import { cache, cacheKeys } from '@/lib/db/cache'
import { CACHE_TTL, SUCCESS_MESSAGES } from '@/lib/constants'

interface Invoice {
    id: string
    client_id: string
    issue_date: string
    due_date: string | null
    status: 'draft' | 'sent' | 'paid'
    total_amount: number
    created_at: string
    client?: {
        name: string
        email: string | null
        address: string | null
        currency: string
    }
    items?: InvoiceItem[]
}

interface InvoiceItem {
    id: string
    invoice_id: string
    description: string
    quantity: number
    unit_price: number
    amount: number
    created_at: string
}

export async function getInvoices(): Promise<Result<Invoice[]>> {
    try {
        // Check cache first
        const cached = cache.get<Invoice[]>(cacheKeys.invoices.all())
        if (cached) {
            logger.debug('Returning cached invoices')
            return success(cached)
        }

        const supabase = await createClient()
        const repository = new InvoiceRepository(supabase)
        const invoices = await repository.findAllWithClient()

        // Cache the results
        cache.set(cacheKeys.invoices.all(), invoices, CACHE_TTL.MEDIUM)

        logger.info('Fetched invoices successfully', { count: invoices.length })
        return success(invoices)
    } catch (error) {
        logger.error('Failed to fetch invoices', error)
        return failure(error as Error)
    }
}

export async function getInvoice(id: string): Promise<Result<Invoice | null>> {
    try {
        // Check cache first
        const cached = cache.get<Invoice>(cacheKeys.invoices.byId(id))
        if (cached) {
            logger.debug('Returning cached invoice', { invoiceId: id })
            return success(cached)
        }

        const supabase = await createClient()
        const repository = new InvoiceRepository(supabase)
        const invoice = await repository.findByIdWithDetails(id)

        if (invoice) {
            // Cache the result
            cache.set(cacheKeys.invoices.byId(id), invoice, CACHE_TTL.MEDIUM)
        }

        logger.info('Fetched invoice successfully', { invoiceId: id })
        return success(invoice)
    } catch (error) {
        logger.error('Failed to fetch invoice', error, { invoiceId: id })
        return failure(error as Error)
    }
}

export async function createInvoiceAction(input: unknown): Promise<Result<{ id: string; message: string }>> {
    try {
        // Validate input
        const validatedInput = createInvoiceSchema.parse(input)

        const supabase = await createClient()
        const repository = new InvoiceRepository(supabase)

        // Create invoice with items
        const invoice = await repository.createWithItems(
            {
                client_id: validatedInput.client_id,
                issue_date: validatedInput.issue_date,
                due_date: validatedInput.due_date ?? null,
                status: validatedInput.status || 'draft',
            },
            validatedInput.items || []
        )

        // Invalidate cache
        cache.delete(cacheKeys.invoices.all())

        // Revalidate paths
        revalidatePath('/invoices')

        logger.info('Invoice created successfully', { invoiceId: invoice.id })
        return success({ id: invoice.id, message: SUCCESS_MESSAGES.INVOICE_CREATED })
    } catch (error) {
        if (error instanceof ValidationError) {
            logger.warn('Invoice validation failed', { error: getErrorMessage(error) })
            return failure(error)
        }
        logger.error('Failed to create invoice', error)
        return failure(error as Error)
    }
}

export async function updateInvoiceStatusAction(id: string, status: 'draft' | 'sent' | 'paid'): Promise<Result<{ message: string }>> {
    try {
        // Validate input
        const validatedInput = updateInvoiceStatusSchema.parse({ id, status })

        const supabase = await createClient()
        const repository = new InvoiceRepository(supabase)
        await repository.update(validatedInput.id, { status: validatedInput.status })

        // Invalidate cache
        cache.delete(cacheKeys.invoices.all())
        cache.delete(cacheKeys.invoices.byId(id))

        // Revalidate paths
        revalidatePath('/invoices')
        revalidatePath(`/invoices/${id}`)

        logger.info('Invoice status updated successfully', { invoiceId: id, status })
        return success({ message: SUCCESS_MESSAGES.INVOICE_UPDATED })
    } catch (error) {
        if (error instanceof ValidationError) {
            logger.warn('Invoice status update validation failed', { error: getErrorMessage(error) })
            return failure(error)
        }
        logger.error('Failed to update invoice status', error)
        return failure(error as Error)
    }
}

export async function deleteInvoiceAction(id: string): Promise<Result<{ message: string }>> {
    try {
        const supabase = await createClient()
        const repository = new InvoiceRepository(supabase)
        await repository.delete(id)

        // Invalidate cache
        cache.deletePattern('invoices:')

        // Revalidate paths
        revalidatePath('/invoices')

        logger.info('Invoice deleted successfully', { invoiceId: id })
        return success({ message: SUCCESS_MESSAGES.INVOICE_DELETED })
    } catch (error) {
        logger.error('Failed to delete invoice', error)
        return failure(error as Error)
    }
}

export async function addInvoiceItemAction(input: unknown): Promise<Result<{ message: string }>> {
    try {
        // Validate input
        const validatedInput = createInvoiceItemSchema.parse(input)
        const amount = validatedInput.quantity * validatedInput.unit_price

        const supabase = await createClient()

        // Insert item
        const { error } = await supabase.from('invoice_items').insert({
            ...validatedInput,
            amount
        })

        if (error) {
            logger.error('Error adding invoice item', error)
            throw new Error('Failed to add invoice item')
        }

        // Recalculate invoice total
        const repository = new InvoiceRepository(supabase)
        await repository.recalculateTotal(validatedInput.invoice_id)

        // Invalidate cache
        cache.delete(cacheKeys.invoices.all())
        cache.delete(cacheKeys.invoices.byId(validatedInput.invoice_id))

        // Revalidate paths
        revalidatePath(`/invoices/${validatedInput.invoice_id}`)
        revalidatePath('/invoices')

        logger.info('Invoice item added successfully', { invoiceId: validatedInput.invoice_id })
        return success({ message: 'Item added successfully' })
    } catch (error) {
        if (error instanceof ValidationError) {
            logger.warn('Invoice item validation failed', { error: getErrorMessage(error) })
            return failure(error)
        }
        logger.error('Failed to add invoice item', error)
        return failure(error as Error)
    }
}

export async function deleteInvoiceItemAction(id: string, invoiceId: string): Promise<Result<{ message: string }>> {
    try {
        const supabase = await createClient()

        // Delete item
        const { error } = await supabase.from('invoice_items').delete().eq('id', id)

        if (error) {
            logger.error('Error deleting invoice item', error)
            throw new Error('Failed to delete invoice item')
        }

        // Recalculate invoice total
        const repository = new InvoiceRepository(supabase)
        await repository.recalculateTotal(invoiceId)

        // Invalidate cache
        cache.delete(cacheKeys.invoices.all())
        cache.delete(cacheKeys.invoices.byId(invoiceId))

        // Revalidate paths
        revalidatePath(`/invoices/${invoiceId}`)
        revalidatePath('/invoices')

        logger.info('Invoice item deleted successfully', { itemId: id, invoiceId })
        return success({ message: 'Item deleted successfully' })
    } catch (error) {
        logger.error('Failed to delete invoice item', error)
        return failure(error as Error)
    }
}

