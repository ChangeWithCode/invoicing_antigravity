import * as React from "react"
import { cn } from "@/utils/cn"

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    icon?: React.ReactNode
    iconPosition?: 'left' | 'right'
    error?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, icon, iconPosition = 'left', error, ...props }, ref) => {
        return (
            <div className="relative w-full">
                {icon && iconPosition === 'left' && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {icon}
                    </div>
                )}
                <input
                    type={type}
                    className={cn(
                        "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm transition-all duration-200",
                        "file:border-0 file:bg-transparent file:text-sm file:font-medium",
                        "placeholder:text-muted-foreground",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary",
                        "focus-visible:shadow-glow-sm",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        error && "border-destructive focus-visible:ring-destructive",
                        icon && iconPosition === 'left' && "pl-10",
                        icon && iconPosition === 'right' && "pr-10",
                        className
                    )}
                    ref={ref}
                    {...props}
                />
                {icon && iconPosition === 'right' && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {icon}
                    </div>
                )}
                {error && (
                    <p className="mt-1 text-xs text-destructive animate-slide-down">{error}</p>
                )}
            </div>
        )
    }
)
Input.displayName = "Input"

export { Input }
