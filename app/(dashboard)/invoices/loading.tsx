export default function InvoicesLoading() {
    return (
        <div className="space-y-6 animate-pulse">
            {/* Header Skeleton */}
            <div className="flex items-center justify-between">
                <div className="h-8 w-32 bg-accent/50 rounded-lg" />
                <div className="h-10 w-32 bg-accent/50 rounded-xl" />
            </div>

            {/* Cards Grid Skeleton */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                        key={i}
                        className="glass-card p-6 rounded-2xl space-y-4"
                    >
                        <div className="flex items-start justify-between">
                            <div className="space-y-2 flex-1">
                                <div className="h-6 w-24 bg-accent/50 rounded-lg" />
                                <div className="h-4 w-32 bg-accent/30 rounded" />
                            </div>
                            <div className="h-6 w-16 bg-accent/50 rounded-full" />
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <div className="h-4 w-20 bg-accent/30 rounded" />
                                <div className="h-4 w-16 bg-accent/30 rounded" />
                            </div>
                            <div className="flex justify-between">
                                <div className="h-4 w-20 bg-accent/30 rounded" />
                                <div className="h-4 w-16 bg-accent/30 rounded" />
                            </div>
                        </div>
                        <div className="pt-2 border-t border-border/50">
                            <div className="h-6 w-24 bg-accent/50 rounded-lg" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
