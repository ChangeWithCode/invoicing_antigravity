import * as React from "react"
import { cn } from "@/utils/cn"
import { Loader2 } from "lucide-react"

export function LoadingSpinner({ className, size = "default" }: { className?: string; size?: "sm" | "default" | "lg" }) {
    const sizeClasses = {
        sm: "h-4 w-4",
        default: "h-8 w-8",
        lg: "h-12 w-12"
    }

    return (
        <div className={cn("flex items-center justify-center", className)}>
            <Loader2 className={cn("animate-spin text-primary", sizeClasses[size])} />
        </div>
    )
}

export function LoadingPage() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="text-center space-y-4 animate-fade-in">
                <div className="relative">
                    <div className="h-16 w-16 rounded-full gradient-primary animate-pulse-glow mx-auto flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                    </div>
                </div>
                <p className="text-sm text-muted-foreground">Loading...</p>
            </div>
        </div>
    )
}

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn("skeleton", className)}
            {...props}
        />
    )
}

export function CardSkeleton() {
    return (
        <div className="glass-card rounded-xl p-6 space-y-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-20 w-full" />
            <div className="flex gap-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-20" />
            </div>
        </div>
    )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
    return (
        <div className="glass-card rounded-xl overflow-hidden">
            <div className="p-4 border-b border-border">
                <Skeleton className="h-4 w-32" />
            </div>
            <div className="divide-y divide-border">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="p-4 flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                        </div>
                        <Skeleton className="h-8 w-24" />
                    </div>
                ))}
            </div>
        </div>
    )
}
