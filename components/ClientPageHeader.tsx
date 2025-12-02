'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import ClientForm from '@/components/ClientForm'

export default function ClientPageHeader() {
    const [isFormOpen, setIsFormOpen] = useState(false)

    return (
        <>
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-white">Clients</h1>
                <button
                    onClick={() => setIsFormOpen(true)}
                    className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Client
                </button>
            </div>

            <ClientForm
                open={isFormOpen}
                onOpenChange={setIsFormOpen}
            />
        </>
    )
}
