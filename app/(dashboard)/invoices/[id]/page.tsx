import { getInvoice } from '@/actions/invoices'
import InvoiceDetailsHeader from '@/components/InvoiceDetailsHeader'
import InvoiceItemsList from '@/components/InvoiceItemsList'
import { notFound } from 'next/navigation'

export default async function InvoiceDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const invoiceResult = await getInvoice(id)

    if (!invoiceResult.success || !invoiceResult.data) {
        console.error('Failed to fetch invoice:', invoiceResult.success ? 'not found' : invoiceResult.error)
        notFound()
    }

    const invoice = invoiceResult.data

    return (
        <div className="space-y-8">
            <InvoiceDetailsHeader invoice={invoice} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">Client Details</h3>
                        <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Name</dt>
                                <dd className="mt-1 text-sm text-gray-900">{invoice.client?.name}</dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Email</dt>
                                <dd className="mt-1 text-sm text-gray-900">{invoice.client?.email || 'N/A'}</dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="text-sm font-medium text-gray-500">Address</dt>
                                <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{invoice.client?.address || 'N/A'}</dd>
                            </div>
                        </dl>
                    </div>

                    <InvoiceItemsList items={invoice.items || []} invoiceId={invoice.id} />
                </div>

                <div className="space-y-6">
                    {/* Sidebar for invoice details or actions could go here */}
                </div>
            </div>
        </div>
    )
}
