'use client'

import { useState, useTransition } from 'react'
import { getClients } from '@/actions/clients'
import { Client } from '@/types/client'
import { logger } from '@/lib/logger'

export function useClients() {
    const [clients, setClients] = useState<Client[]>([])
    const [error, setError] = useState<Error | null>(null)
    const [isPending, startTransition] = useTransition()

    const fetchClients = () => {
        startTransition(async () => {
            const result = await getClients()
            if (result.success) {
                setClients(result.data)
                setError(null)
            } else {
                setError(result.error)
                logger.error('Failed to fetch clients in hook', result.error)
            }
        })
    }

    return {
        clients,
        error,
        isLoading: isPending,
        fetchClients,
        refetch: fetchClients,
    }
}
