import { getInvoices } from '@/actions/invoices'
import { getClients } from '@/actions/clients'
import InvoiceList from '@/components/InvoiceList'
import InvoicePageHeader from '@/components/InvoicePageHeader'

export default async function InvoicesPage() {
    const [invoicesResult, clientsResult] = await Promise.all([
        getInvoices(),
        getClients(),
    ])

    if (!invoicesResult.success || !clientsResult.success) {
        console.error('Failed to fetch data:', {
            invoices: invoicesResult.success ? 'ok' : invoicesResult.error,
            clients: clientsResult.success ? 'ok' : clientsResult.error,
        })
        return (
            <div className="space-y-6">
                <InvoicePageHeader clients={[]} />
                <div className="text-center py-12">
                    <p className="text-red-500">Failed to load invoices. Please try again.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <InvoicePageHeader clients={clientsResult.data} />
            <InvoiceList invoices={invoicesResult.data} clients={clientsResult.data} />
        </div>
    )
}
