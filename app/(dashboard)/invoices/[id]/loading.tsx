export default function InvoiceDetailsLoading() {
    return (
        <div className="space-y-6 animate-pulse">
            {/* Header Skeleton */}
            <div className="glass-card p-6 rounded-2xl space-y-4">
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <div className="h-8 w-32 bg-accent/50 rounded-lg" />
                        <div className="h-4 w-24 bg-accent/30 rounded" />
                    </div>
                    <div className="flex gap-2">
                        <div className="h-10 w-24 bg-accent/50 rounded-xl" />
                        <div className="h-10 w-24 bg-accent/50 rounded-xl" />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
                    <div className="space-y-2">
                        <div className="h-4 w-16 bg-accent/30 rounded" />
                        <div className="h-5 w-32 bg-accent/50 rounded" />
                    </div>
                    <div className="space-y-2">
                        <div className="h-4 w-16 bg-accent/30 rounded" />
                        <div className="h-5 w-24 bg-accent/50 rounded" />
                    </div>
                </div>
            </div>

            {/* Items Skeleton */}
            <div className="glass-card p-6 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                    <div className="h-6 w-32 bg-accent/50 rounded-lg" />
                    <div className="h-10 w-24 bg-accent/50 rounded-xl" />
                </div>
                <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-accent/20 rounded-xl">
                            <div className="space-y-2 flex-1">
                                <div className="h-5 w-48 bg-accent/50 rounded" />
                                <div className="h-4 w-32 bg-accent/30 rounded" />
                            </div>
                            <div className="h-6 w-20 bg-accent/50 rounded-lg" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
