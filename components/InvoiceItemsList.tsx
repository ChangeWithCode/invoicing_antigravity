'use client'

import { InvoiceItem } from '@/types/invoice'
import { Trash } from 'lucide-react'
import { deleteInvoiceItemAction } from '@/actions/invoices'

export default function InvoiceItemsList({ items, invoiceId }: { items: InvoiceItem[], invoiceId: string }) {
    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to remove this item?')) {
            await deleteInvoiceItemAction(id, invoiceId)
        }
    }

    return (
        <div className="glass overflow-hidden rounded-xl shadow-sm">
            <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/50">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Description
                        </th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Qty
                        </th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Unit Price
                        </th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Amount
                        </th>
                        <th scope="col" className="relative px-6 py-3">
                            <span className="sr-only">Actions</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border bg-transparent">
                    {items.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-sm text-muted-foreground">
                                No items added yet.
                            </td>
                        </tr>
                    ) : (
                        items.map((item) => (
                            <tr key={item.id} className="group hover:bg-muted/50 transition-colors">
                                <td className="px-6 py-4 text-sm text-foreground">
                                    {item.description}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm text-muted-foreground">
                                    {item.quantity}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm text-muted-foreground">
                                    ${item.unit_price.toFixed(2)}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium text-foreground">
                                    ${item.amount.toFixed(2)}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                    <button
                                        onClick={() => handleDelete(item.id)}
                                        className="text-muted-foreground hover:text-destructive transition-colors"
                                    >
                                        <Trash className="h-4 w-4" />
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
                <tfoot className="bg-muted/50">
                    <tr>
                        <td colSpan={3} className="px-6 py-4 text-right text-sm font-medium text-foreground">
                            Total
                        </td>
                        <td className="px-6 py-4 text-right text-sm font-bold text-foreground">
                            ${items.reduce((sum, item) => sum + item.amount, 0).toFixed(2)}
                        </td>
                        <td></td>
                    </tr>
                </tfoot>
            </table>
        </div>
    )
}
