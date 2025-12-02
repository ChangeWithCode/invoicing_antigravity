'use client'

import { ThemeToggle } from './ThemeToggle'
import { usePathname } from 'next/navigation'
import { cn } from '@/utils/cn'
import { useAuth } from './providers/AuthProvider'

export default function Header() {
    const { user } = useAuth()
    const pathname = usePathname()

    // Get page title from pathname
    const getPageTitle = () => {
        if (pathname === '/') return 'Dashboard'
        if (pathname.startsWith('/clients')) return 'Clients'
        if (pathname.startsWith('/projects')) return 'Projects'
        if (pathname.startsWith('/invoices')) return 'Invoices'
        return 'Dashboard'
    }

    return (
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 glass-header shadow-sm sm:gap-x-6 px-4 sm:px-6 lg:px-8">
            {/* Gradient Bottom Border */}
            <div className="absolute bottom-0 left-0 right-0 h-[2px] gradient-primary opacity-50" />

            <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
                <div className="flex flex-1 items-center gap-x-4">
                    <h1 className="text-lg font-bold leading-6 text-foreground">{getPageTitle()}</h1>
                </div>

                <div className="flex items-center gap-x-4 lg:gap-x-6">
                    <ThemeToggle />

                    <div className="h-6 w-px bg-border" aria-hidden="true" />

                    {user && (
                        <div className="flex items-center gap-x-4">
                            <div className="flex items-center gap-x-3">
                                <div className="relative group">
                                    <div className="absolute -inset-0.5 gradient-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur" />
                                    <div className="relative h-9 w-9 rounded-full gradient-primary flex items-center justify-center text-white font-semibold shadow-md group-hover:scale-110 transition-transform duration-200">
                                        {user.email?.[0].toUpperCase()}
                                    </div>
                                </div>
                                <div className="hidden sm:block">
                                    <span className="text-sm font-semibold leading-6 text-foreground">
                                        {user.email}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
