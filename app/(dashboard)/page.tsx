import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { DollarSign, Users, FolderKanban, FileText, TrendingUp, TrendingDown } from 'lucide-react'
import { RevenueChart } from '@/components/charts/RevenueChart'
import { InvoiceStatusChart } from '@/components/charts/InvoiceStatusChart'
import { RecentActivityList } from '@/components/charts/RecentActivityList'

export default async function Dashboard() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch real data from database
    const [
        { data: clients },
        { data: projects },
        { data: invoices },
        { data: paidInvoices },
    ] = await Promise.all([
        supabase.from('clients').select('id').eq('user_id', user.id),
        supabase.from('projects').select('id, status').eq('status', 'active'),
        supabase.from('invoices').select('id, status, total_amount, created_at, client_id, clients(name)'),
        supabase.from('invoices').select('total_amount, created_at').eq('status', 'paid'),
    ])

    // Calculate stats
    const totalRevenue = paidInvoices?.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) || 0
    const activeClientsCount = clients?.length || 0
    const activeProjectsCount = projects?.length || 0
    const pendingInvoicesCount = invoices?.filter(inv => inv.status === 'draft' || inv.status === 'sent').length || 0

    // Calculate revenue trend for last 6 months
    const now = new Date()
    const revenueByMonth = new Map<string, number>()
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const key = `${monthNames[date.getMonth()]} ${date.getFullYear()}`
        revenueByMonth.set(key, 0)
    }

    paidInvoices?.forEach(invoice => {
        const date = new Date(invoice.created_at)
        const key = `${monthNames[date.getMonth()]} ${date.getFullYear()}`
        if (revenueByMonth.has(key)) {
            revenueByMonth.set(key, (revenueByMonth.get(key) || 0) + (invoice.total_amount || 0))
        }
    })

    const revenueData = Array.from(revenueByMonth.entries()).map(([month, revenue]) => ({
        month: month.split(' ')[0], // Just the month name
        revenue,
    }))

    // Calculate invoice status distribution
    const invoiceStatusData = {
        draft: invoices?.filter(inv => inv.status === 'draft').length || 0,
        sent: invoices?.filter(inv => inv.status === 'sent').length || 0,
        paid: invoices?.filter(inv => inv.status === 'paid').length || 0,
    }

    // Get recent invoices with client names
    const recentInvoices = (invoices || [])
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5)
        .map(inv => ({
            id: inv.id,
            client_name: (inv.clients as any)?.name || 'Unknown Client',
            total_amount: inv.total_amount || 0,
            status: inv.status as 'draft' | 'sent' | 'paid',
            created_at: inv.created_at,
        }))

    // Calculate changes (mock for now - would need historical data)
    const stats = [
        {
            name: 'Total Revenue',
            value: `$${totalRevenue.toLocaleString()}`,
            change: '+20.1%',
            isPositive: true,
            icon: DollarSign
        },
        {
            name: 'Active Clients',
            value: activeClientsCount.toString(),
            change: '+2',
            isPositive: true,
            icon: Users
        },
        {
            name: 'Active Projects',
            value: activeProjectsCount.toString(),
            change: '+1',
            isPositive: true,
            icon: FolderKanban
        },
        {
            name: 'Pending Invoices',
            value: pendingInvoicesCount.toString(),
            change: '-1',
            isPositive: false,
            icon: FileText
        },
    ]

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-foreground">Overview</h2>
                <p className="text-muted-foreground">Welcome back, here&apos;s what&apos;s happening today.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat, index) => (
                    <div
                        key={stat.name}
                        className="glass-card rounded-xl p-6 shadow-premium hover-lift transition-smooth animate-slide-up"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className="flex items-center justify-between space-y-0 pb-2">
                            <p className="text-sm font-medium text-muted-foreground">{stat.name}</p>
                            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                                <stat.icon className="h-5 w-5 text-primary" />
                            </div>
                        </div>
                        <div className="flex items-baseline justify-between pt-4">
                            <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                            <div className={`flex items-center text-xs font-medium ${stat.isPositive ? 'text-success' : 'text-muted-foreground'}`}>
                                {stat.change}
                                {stat.isPositive ? (
                                    <TrendingUp className="ml-1 h-3 w-3" />
                                ) : (
                                    <TrendingDown className="ml-1 h-3 w-3" />
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                {/* Revenue Chart */}
                <div className="glass-card col-span-4 rounded-xl p-6 shadow-premium animate-slide-up" style={{ animationDelay: '400ms' }}>
                    <div className="mb-4">
                        <h3 className="text-lg font-semibold text-foreground">Revenue Trend</h3>
                        <p className="text-sm text-muted-foreground">Your revenue over the last 6 months</p>
                    </div>
                    <div className="h-[300px]">
                        <RevenueChart data={revenueData} />
                    </div>
                </div>

                {/* Invoice Status Chart */}
                <div className="glass-card col-span-3 rounded-xl p-6 shadow-premium animate-slide-up" style={{ animationDelay: '500ms' }}>
                    <div className="mb-4">
                        <h3 className="text-lg font-semibold text-foreground">Invoice Status</h3>
                        <p className="text-sm text-muted-foreground">Distribution of invoice statuses</p>
                    </div>
                    <div className="h-[300px]">
                        <InvoiceStatusChart data={invoiceStatusData} />
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="grid gap-4 md:grid-cols-2">
                <div className="glass-card rounded-xl p-6 shadow-premium animate-slide-up" style={{ animationDelay: '600ms' }}>
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
                        <p className="text-sm text-muted-foreground">Latest invoice updates</p>
                    </div>
                    <RecentActivityList invoices={recentInvoices} />
                </div>

                {/* Quick Stats */}
                <div className="glass-card rounded-xl p-6 shadow-premium animate-slide-up" style={{ animationDelay: '700ms' }}>
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-foreground">Quick Insights</h3>
                        <p className="text-sm text-muted-foreground">Key metrics at a glance</p>
                    </div>
                    <div className="space-y-6">
                        <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
                            <div>
                                <p className="text-sm text-muted-foreground">Average Invoice</p>
                                <p className="text-2xl font-bold text-foreground">
                                    ${invoices && invoices.length > 0 ? Math.round(totalRevenue / (invoiceStatusData.paid || 1)).toLocaleString() : '0'}
                                </p>
                            </div>
                            <DollarSign className="h-8 w-8 text-primary" />
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-success/10 to-success/5 border border-success/20">
                            <div>
                                <p className="text-sm text-muted-foreground">Collection Rate</p>
                                <p className="text-2xl font-bold text-foreground">
                                    {invoices && invoices.length > 0 ? Math.round((invoiceStatusData.paid / invoices.length) * 100) : 0}%
                                </p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-success" />
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-warning/10 to-warning/5 border border-warning/20">
                            <div>
                                <p className="text-sm text-muted-foreground">Outstanding</p>
                                <p className="text-2xl font-bold text-foreground">
                                    ${invoices?.filter(inv => inv.status !== 'paid').reduce((sum, inv) => sum + (inv.total_amount || 0), 0).toLocaleString() || '0'}
                                </p>
                            </div>
                            <FileText className="h-8 w-8 text-warning" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
