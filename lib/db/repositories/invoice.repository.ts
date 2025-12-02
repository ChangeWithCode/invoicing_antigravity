import { SupabaseClient } from '@supabase/supabase-js'
import { BaseRepository } from './base.repository'
import { logger } from '@/lib/logger'
import { DatabaseError } from '@/lib/errors'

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

export class InvoiceRepository extends BaseRepository<Invoice> {
    constructor(supabase: SupabaseClient) {
        super(supabase, 'invoices')
    }

    /**
     * Find all invoices with client information
     */
    async findAllWithClient(): Promise<Invoice[]> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*, client:clients(name)')
                .order('created_at', { ascending: false })

            if (error) {
                logger.error('Error fetching invoices with client', error)
                throw new DatabaseError('Failed to fetch invoices')
            }

            return data as Invoice[]
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findAllWithClient', error)
            throw new DatabaseError('Failed to fetch invoices')
        }
    }

    /**
     * Find invoice by ID with client and items
     */
    async findByIdWithDetails(id: string): Promise<Invoice | null> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*, client:clients(*), items:invoice_items(*)')
                .eq('id', id)
                .single()

            if (error) {
                if (error.code === 'PGRST116') {
                    return null
                }
                logger.error('Error fetching invoice by ID with details', error, { id })
                throw new DatabaseError('Failed to fetch invoice')
            }

            return data as Invoice
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findByIdWithDetails', error, { id })
            throw new DatabaseError('Failed to fetch invoice')
        }
    }

    /**
     * Create invoice with items in a transaction
     */
    async createWithItems(
        invoiceData: Omit<Invoice, 'id' | 'created_at' | 'total_amount'>,
        items: Array<Omit<InvoiceItem, 'id' | 'invoice_id' | 'created_at' | 'amount'>>
    ): Promise<Invoice> {
        try {
            // 1. Create invoice
            const { data: invoice, error: invoiceError } = await this.supabase
                .from(this.tableName)
                .insert({
                    ...invoiceData,
                    total_amount: 0,
                })
                .select()
                .single()

            if (invoiceError) {
                logger.error('Error creating invoice', invoiceError, { invoiceData })
                throw new DatabaseError('Failed to create invoice')
            }

            // 2. Create items if any
            if (items.length > 0) {
                const itemsToInsert = items.map((item) => ({
                    invoice_id: invoice.id,
                    description: item.description,
                    quantity: item.quantity,
                    unit_price: item.unit_price,
                    amount: item.quantity * item.unit_price,
                }))

                const { error: itemsError } = await this.supabase
                    .from('invoice_items')
                    .insert(itemsToInsert)

                if (itemsError) {
                    // Rollback: delete the invoice
                    await this.supabase.from(this.tableName).delete().eq('id', invoice.id)
                    logger.error('Error creating invoice items', itemsError, { invoiceId: invoice.id })
                    throw new DatabaseError('Failed to create invoice items')
                }

                // 3. Update total amount
                const total = itemsToInsert.reduce((sum, item) => sum + item.amount, 0)
                const { error: updateError } = await this.supabase
                    .from(this.tableName)
                    .update({ total_amount: total })
                    .eq('id', invoice.id)

                if (updateError) {
                    logger.error('Error updating invoice total', updateError, { invoiceId: invoice.id })
                    throw new DatabaseError('Failed to update invoice total')
                }

                invoice.total_amount = total
            }

            return invoice as Invoice
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in createWithItems', error)
            throw new DatabaseError('Failed to create invoice')
        }
    }

    /**
     * Recalculate and update invoice total
     */
    async recalculateTotal(invoiceId: string): Promise<number> {
        try {
            const { data: items, error } = await this.supabase
                .from('invoice_items')
                .select('amount')
                .eq('invoice_id', invoiceId)

            if (error) {
                logger.error('Error fetching invoice items for total calculation', error, { invoiceId })
                throw new DatabaseError('Failed to calculate invoice total')
            }

            const total = items?.reduce((sum, item) => sum + item.amount, 0) || 0

            const { error: updateError } = await this.supabase
                .from(this.tableName)
                .update({ total_amount: total })
                .eq('id', invoiceId)

            if (updateError) {
                logger.error('Error updating invoice total', updateError, { invoiceId })
                throw new DatabaseError('Failed to update invoice total')
            }

            return total
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in recalculateTotal', error, { invoiceId })
            throw new DatabaseError('Failed to calculate invoice total')
        }
    }
}
