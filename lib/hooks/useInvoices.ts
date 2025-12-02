'use client'

import { useState, useTransition } from 'react'
import { getInvoices, getInvoice } from '@/actions/invoices'
import { Invoice } from '@/types/invoice'
import { logger } from '@/lib/logger'

export function useInvoices() {
    const [invoices, setInvoices] = useState<Invoice[]>([])
    const [error, setError] = useState<Error | null>(null)
    const [isPending, startTransition] = useTransition()

    const fetchInvoices = () => {
        startTransition(async () => {
            const result = await getInvoices()
            if (result.success) {
                setInvoices(result.data)
                setError(null)
            } else {
                setError(result.error)
                logger.error('Failed to fetch invoices in hook', result.error)
            }
        })
    }

    return {
        invoices,
        error,
        isLoading: isPending,
        fetchInvoices,
        refetch: fetchInvoices,
    }
}

export function useInvoice(id: string) {
    const [invoice, setInvoice] = useState<Invoice | null>(null)
    const [error, setError] = useState<Error | null>(null)
    const [isPending, startTransition] = useTransition()

    const fetchInvoice = () => {
        startTransition(async () => {
            const result = await getInvoice(id)
            if (result.success) {
                setInvoice(result.data)
                setError(null)
            } else {
                setError(result.error)
                logger.error('Failed to fetch invoice in hook', result.error)
            }
        })
    }

    return {
        invoice,
        error,
        isLoading: isPending,
        fetchInvoice,
        refetch: fetchInvoice,
    }
}
