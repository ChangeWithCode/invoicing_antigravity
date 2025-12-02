'use client'

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface RevenueData {
    month: string
    revenue: number
}

interface RevenueChartProps {
    data: RevenueData[]
}

export function RevenueChart({ data }: RevenueChartProps) {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
                <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="hsl(280, 70%, 60%)" stopOpacity={0.1} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis
                    dataKey="month"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                />
                <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                />
                <Tooltip
                    content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                            return (
                                <div className="glass-card rounded-lg p-3 shadow-lg">
                                    <p className="text-sm font-medium text-foreground">
                                        {payload[0].payload.month}
                                    </p>
                                    <p className="text-lg font-bold gradient-text-primary">
                                        ${payload[0].value?.toLocaleString()}
                                    </p>
                                </div>
                            )
                        }
                        return null
                    }}
                />
                <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(221, 83%, 53%)"
                    strokeWidth={2}
                    fill="url(#revenueGradient)"
                    animationDuration={1000}
                />
            </AreaChart>
        </ResponsiveContainer>
    )
}
