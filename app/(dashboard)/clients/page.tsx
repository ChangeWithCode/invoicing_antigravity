import { getClients } from '@/actions/clients'
import ClientList from '@/components/ClientList'
import ClientPageHeader from '@/components/ClientPageHeader'

export default async function ClientsPage() {
    const clients = await getClients()

    return (
        <div className="space-y-6">
            <ClientPageHeader />
            <ClientList clients={clients} />
        </div>
    )
}
