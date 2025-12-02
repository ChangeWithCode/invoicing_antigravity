'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import InvoiceForm from '@/components/InvoiceForm'
import { Client } from '@/types/client'

export default function InvoicePageHeader({ clients }: { clients: Client[] }) {
    const [isFormOpen, setIsFormOpen] = useState(false)

    return (
        <>
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-white">Invoices</h1>
                <button
                    onClick={() => setIsFormOpen(true)}
                    className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Create Invoice
                </button>
            </div>

            <InvoiceForm
                clients={clients}
                open={isFormOpen}
                onOpenChange={setIsFormOpen}
            />
        </>
    )
}
