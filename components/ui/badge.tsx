import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/utils/cn"

const badgeVariants = cva(
    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200",
    {
        variants: {
            variant: {
                default: "bg-primary/10 text-primary border border-primary/20",
                secondary: "bg-secondary text-secondary-foreground",
                success: "gradient-success text-white shadow-sm",
                warning: "bg-warning/10 text-warning border border-warning/20",
                destructive: "bg-destructive/10 text-destructive border border-destructive/20",
                outline: "border border-border text-foreground",
                gradient: "gradient-primary text-white shadow-sm",
                paid: "gradient-success text-white shadow-sm",
                sent: "bg-blue-500/10 text-blue-500 border border-blue-500/20",
                draft: "bg-gray-500/10 text-gray-500 border border-gray-500/20",
            },
            size: {
                default: "px-3 py-1 text-xs",
                sm: "px-2 py-0.5 text-[10px]",
                lg: "px-4 py-1.5 text-sm",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
    icon?: React.ReactNode
}

function Badge({ className, variant, size, icon, children, ...props }: BadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant, size }), className)} {...props}>
            {icon && <span className="h-3 w-3">{icon}</span>}
            {children}
        </div>
    )
}

export { Badge, badgeVariants }
