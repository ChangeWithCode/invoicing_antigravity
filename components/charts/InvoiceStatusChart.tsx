'use client'

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

interface InvoiceStatusData {
    draft: number
    sent: number
    paid: number
}

interface InvoiceStatusChartProps {
    data: InvoiceStatusData
}

const COLORS = {
    draft: 'hsl(240, 5%, 64.9%)', // muted
    sent: 'hsl(38, 92%, 50%)', // warning
    paid: 'hsl(142, 76%, 36%)', // success
}

export function InvoiceStatusChart({ data }: InvoiceStatusChartProps) {
    const chartData = [
        { name: 'Draft', value: data.draft, color: COLORS.draft },
        { name: 'Sent', value: data.sent, color: COLORS.sent },
        { name: 'Paid', value: data.paid, color: COLORS.paid },
    ].filter(item => item.value > 0) // Only show non-zero values

    const total = data.draft + data.sent + data.paid

    if (total === 0) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-sm text-muted-foreground">No invoices yet</p>
            </div>
        )
    }

    return (
        <div className="flex h-full items-center justify-between">
            <ResponsiveContainer width="50%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                        animationDuration={1000}
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                        content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                                const percentage = ((payload[0].value as number / total) * 100).toFixed(1)
                                return (
                                    <div className="glass-card rounded-lg p-3 shadow-lg">
                                        <p className="text-sm font-medium text-foreground">
                                            {payload[0].name}
                                        </p>
                                        <p className="text-lg font-bold text-foreground">
                                            {payload[0].value} ({percentage}%)
                                        </p>
                                    </div>
                                )
                            }
                            return null
                        }}
                    />
                </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-3">
                {chartData.map((item) => {
                    const percentage = ((item.value / total) * 100).toFixed(0)
                    return (
                        <div key={item.name} className="flex items-center gap-3">
                            <div
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: item.color }}
                            />
                            <div className="flex flex-col">
                                <span className="text-xs text-muted-foreground">{item.name}</span>
                                <span className="text-sm font-semibold text-foreground">
                                    {item.value} ({percentage}%)
                                </span>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
