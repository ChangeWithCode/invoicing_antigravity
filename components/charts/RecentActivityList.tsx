'use client'

import { formatDistanceToNow } from 'date-fns'

interface Invoice {
    id: string
    client_name: string
    total_amount: number
    status: 'draft' | 'sent' | 'paid'
    created_at: string
}

interface RecentActivityListProps {
    invoices: Invoice[]
}

const STATUS_COLORS = {
    draft: 'bg-muted text-muted-foreground',
    sent: 'bg-warning/20 text-warning',
    paid: 'bg-success/20 text-success',
}

function getInitials(name: string): string {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
}

function getAvatarColor(name: string): string {
    const colors = [
        'bg-gradient-to-br from-blue-500 to-purple-500',
        'bg-gradient-to-br from-purple-500 to-pink-500',
        'bg-gradient-to-br from-green-500 to-teal-500',
        'bg-gradient-to-br from-orange-500 to-red-500',
        'bg-gradient-to-br from-indigo-500 to-blue-500',
    ]
    const index = name.charCodeAt(0) % colors.length
    return colors[index]
}

export function RecentActivityList({ invoices }: RecentActivityListProps) {
    if (invoices.length === 0) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-sm text-muted-foreground">No recent activity</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {invoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center gap-4 group">
                    <div
                        className={`h-10 w-10 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md transition-transform group-hover:scale-110 ${getAvatarColor(invoice.client_name)}`}
                    >
                        {getInitials(invoice.client_name)}
                    </div>
                    <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium leading-none text-foreground">
                            {invoice.client_name}
                        </p>
                        <div className="flex items-center gap-2">
                            <span
                                className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[invoice.status]}`}
                            >
                                {invoice.status}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(invoice.created_at), { addSuffix: true })}
                            </span>
                        </div>
                    </div>
                    <div className="text-sm font-semibold text-foreground">
                        ${invoice.total_amount.toLocaleString()}
                    </div>
                </div>
            ))}
        </div>
    )
}
