import { getClients } from '@/actions/clients'
import ClientList from '@/components/ClientList'
import ClientPageHeader from '@/components/ClientPageHeader'
import { redirect } from 'next/navigation'

export default async function ClientsPage() {
    const result = await getClients()

    if (!result.success) {
        // Log error and show empty state or redirect
        console.error('Failed to fetch clients:', result.error)
        return (
            <div className="space-y-6">
                <ClientPageHeader />
                <div className="text-center py-12">
                    <p className="text-red-500">Failed to load clients. Please try again.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <ClientPageHeader />
            <ClientList clients={result.data} />
        </div>
    )
}
