'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { CreateInvoiceInput, UpdateInvoiceInput, CreateInvoiceItemInput } from '@/types/invoice'

export async function getInvoices() {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('invoices')
        .select('*, client:clients(name)')
        .order('created_at', { ascending: false })

    if (error) {
        throw new Error(error.message)
    }

    return data
}

export async function getInvoice(id: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('invoices')
        .select('*, client:clients(*), items:invoice_items(*)')
        .eq('id', id)
        .single()

    if (error) {
        throw new Error(error.message)
    }

    return data
}

export async function createInvoiceAction(input: CreateInvoiceInput) {
    const supabase = await createClient()

    // 1. Create Invoice
    const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert({
            client_id: input.client_id,
            issue_date: input.issue_date,
            due_date: input.due_date,
            status: input.status || 'draft',
            total_amount: 0 // Will calculate later
        })
        .select()
        .single()

    if (invoiceError) {
        throw new Error(invoiceError.message)
    }

    // 2. Create Items if any
    if (input.items && input.items.length > 0) {
        const itemsToInsert = input.items.map(item => ({
            invoice_id: invoice.id,
            description: item.description,
            quantity: item.quantity,
            unit_price: item.unit_price,
            amount: item.quantity * item.unit_price
        }))

        const { error: itemsError } = await supabase
            .from('invoice_items')
            .insert(itemsToInsert)

        if (itemsError) {
            throw new Error(itemsError.message)
        }

        // 3. Update Total Amount
        const total = itemsToInsert.reduce((sum, item) => sum + item.amount, 0)
        await supabase
            .from('invoices')
            .update({ total_amount: total })
            .eq('id', invoice.id)
    }

    revalidatePath('/invoices')
    revalidateTag('invoices')
    return invoice.id
}

export async function updateInvoiceStatusAction(id: string, status: 'draft' | 'sent' | 'paid') {
    const supabase = await createClient()
    const { error } = await supabase
        .from('invoices')
        .update({ status })
        .eq('id', id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath('/invoices')
    revalidatePath(`/invoices/${id}`)
    revalidateTag('invoices')
    revalidateTag(`invoice-${id}`)
}

export async function deleteInvoiceAction(id: string) {
    const supabase = await createClient()

    // Delete items first (cascade should handle this usually, but good to be explicit if needed, 
    // though here we rely on cascade or just delete invoice)
    const { error } = await supabase.from('invoices').delete().eq('id', id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath('/invoices')
    revalidateTag('invoices')
}

export async function addInvoiceItemAction(input: CreateInvoiceItemInput) {
    const supabase = await createClient()
    const amount = input.quantity * input.unit_price

    const { error } = await supabase.from('invoice_items').insert({
        ...input,
        amount
    })

    if (error) {
        throw new Error(error.message)
    }

    // Recalculate invoice total
    // This is a bit naive, ideally we do this in a DB trigger or a stored procedure transaction
    // But for now, let's fetch all items and sum them
    const { data: items } = await supabase
        .from('invoice_items')
        .select('amount')
        .eq('invoice_id', input.invoice_id)

    if (items) {
        const total = items.reduce((sum, item) => sum + item.amount, 0)
        await supabase
            .from('invoices')
            .update({ total_amount: total })
            .eq('id', input.invoice_id)
    }

    revalidatePath(`/invoices/${input.invoice_id}`)
    revalidateTag('invoices')
    revalidateTag(`invoice-${input.invoice_id}`)
}

export async function deleteInvoiceItemAction(id: string, invoiceId: string) {
    const supabase = await createClient()

    const { error } = await supabase.from('invoice_items').delete().eq('id', id)

    if (error) {
        throw new Error(error.message)
    }

    // Recalculate invoice total
    const { data: items } = await supabase
        .from('invoice_items')
        .select('amount')
        .eq('invoice_id', invoiceId)

    if (items) {
        const total = items.reduce((sum, item) => sum + item.amount, 0)
        await supabase
            .from('invoices')
            .update({ total_amount: total })
            .eq('id', invoiceId)
    }

    revalidatePath(`/invoices/${invoiceId}`)
    revalidateTag('invoices')
    revalidateTag(`invoice-${invoiceId}`)
}
