'use client'

import { Invoice } from '@/types/invoice'
import { Client } from '@/types/client'
import { MoreHorizontal, Eye, Trash, CheckCircle, Send, FileText, Calendar, DollarSign } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import Link from 'next/link'
import { deleteInvoiceAction, updateInvoiceStatusAction } from '@/actions/invoices'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/utils/cn'

export default function InvoiceList({ invoices, clients }: { invoices: Invoice[], clients: Client[] }) {
    const router = useRouter()

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this invoice?')) {
            await deleteInvoiceAction(id)
        }
    }

    const handleStatusChange = async (id: string, status: 'draft' | 'sent' | 'paid') => {
        await updateInvoiceStatusAction(id, status)
        router.refresh()
    }

    const getStatusVariant = (status: string): "paid" | "sent" | "draft" => {
        return status as "paid" | "sent" | "draft"
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'paid':
                return <CheckCircle className="h-3 w-3" />
            case 'sent':
                return <Send className="h-3 w-3" />
            default:
                return <FileText className="h-3 w-3" />
        }
    }

    if (invoices.length === 0) {
        return (
            <div className="glass-card rounded-xl p-12 text-center animate-fade-in">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No invoices yet</h3>
                <p className="text-sm text-muted-foreground">
                    Create your first invoice to start billing clients
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-4 animate-fade-in">
            {invoices.map((invoice, index) => (
                <Card
                    key={invoice.id}
                    variant="glass"
                    className={cn(
                        "group relative overflow-hidden",
                        "animate-slide-up"
                    )}
                    style={{ animationDelay: `${index * 30}ms` }}
                >
                    {/* Status Indicator Bar */}
                    <div className={cn(
                        "absolute top-0 left-0 right-0 h-1",
                        invoice.status === 'paid' && 'gradient-success',
                        invoice.status === 'sent' && 'bg-blue-500',
                        invoice.status === 'draft' && 'bg-gray-500'
                    )} />

                    <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                            {/* Left Section - Invoice Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-3">
                                    <Link
                                        href={`/invoices/${invoice.id}`}
                                        className="text-lg font-bold text-foreground hover:gradient-text-primary transition-all duration-200"
                                    >
                                        #{invoice.id.slice(0, 8).toUpperCase()}
                                    </Link>
                                    <Badge variant={getStatusVariant(invoice.status)} icon={getStatusIcon(invoice.status)}>
                                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <FileText className="h-4 w-4 flex-shrink-0" />
                                        <span className="truncate">{invoice.client?.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Calendar className="h-4 w-4 flex-shrink-0" />
                                        <span>{new Date(invoice.issue_date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                                        <span className={cn(
                                            "font-bold text-lg",
                                            invoice.total_amount && invoice.total_amount > 1000
                                                ? "gradient-text-primary"
                                                : "text-foreground"
                                        )}>
                                            ${invoice.total_amount?.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Right Section - Actions */}
                            <DropdownMenu.Root>
                                <DropdownMenu.Trigger asChild>
                                    <button className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-accent">
                                        <MoreHorizontal className="h-5 w-5" />
                                    </button>
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Portal>
                                    <DropdownMenu.Content
                                        className="min-w-[180px] rounded-xl border border-border glass-card p-1 shadow-premium animate-scale-in z-50"
                                        sideOffset={5}
                                    >
                                        <DropdownMenu.Item className="group flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-sm text-foreground outline-none hover:bg-accent transition-colors">
                                            <Link href={`/invoices/${invoice.id}`} className="flex w-full items-center">
                                                <Eye className="mr-2 h-4 w-4" />
                                                View Details
                                            </Link>
                                        </DropdownMenu.Item>
                                        {invoice.status !== 'paid' && (
                                            <DropdownMenu.Item
                                                className="group flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-sm text-foreground outline-none hover:bg-accent transition-colors"
                                                onSelect={() => handleStatusChange(invoice.id, 'paid')}
                                            >
                                                <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                                                Mark Paid
                                            </DropdownMenu.Item>
                                        )}
                                        {invoice.status === 'draft' && (
                                            <DropdownMenu.Item
                                                className="group flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-sm text-foreground outline-none hover:bg-accent transition-colors"
                                                onSelect={() => handleStatusChange(invoice.id, 'sent')}
                                            >
                                                <Send className="mr-2 h-4 w-4 text-blue-500" />
                                                Mark Sent
                                            </DropdownMenu.Item>
                                        )}
                                        <DropdownMenu.Separator className="my-1 h-px bg-border" />
                                        <DropdownMenu.Item
                                            className="group flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-sm text-destructive outline-none hover:bg-destructive/10 transition-colors"
                                            onSelect={() => handleDelete(invoice.id)}
                                        >
                                            <Trash className="mr-2 h-4 w-4" />
                                            Delete
                                        </DropdownMenu.Item>
                                    </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                            </DropdownMenu.Root>
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    )
}
