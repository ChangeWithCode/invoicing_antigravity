import { getInvoices } from '@/actions/invoices'
import { getClients } from '@/actions/clients'
import InvoiceList from '@/components/InvoiceList'
import InvoicePageHeader from '@/components/InvoicePageHeader'

export default async function InvoicesPage() {
    const [invoices, clients] = await Promise.all([
        getInvoices(),
        getClients(),
    ])

    return (
        <div className="space-y-6">
            <InvoicePageHeader clients={clients} />
            <InvoiceList invoices={invoices} clients={clients} />
        </div>
    )
}
