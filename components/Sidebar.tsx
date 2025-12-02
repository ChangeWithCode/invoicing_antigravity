'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, FolderKanban, FileText, LogOut } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { cn } from '@/utils/cn'

const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Clients', href: '/clients', icon: Users },
    { name: 'Projects', href: '/projects', icon: FolderKanban },
    { name: 'Invoices', href: '/invoices', icon: FileText },
]

export default function Sidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
    }

    return (
        <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
            {/* Gradient Accent Border */}
            <div className="absolute left-0 top-0 bottom-0 w-1 gradient-primary" />

            <div className="flex grow flex-col gap-y-5 overflow-y-auto glass-sidebar px-6 pb-4">
                {/* Logo */}
                <div className="flex h-16 shrink-0 items-center">
                    <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 rounded-xl gradient-primary shadow-glow-sm flex items-center justify-center group-hover:shadow-glow transition-all duration-300">
                            <FileText className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-xl gradient-text-primary">InvoiceApp</h1>
                            <p className="text-xs text-muted-foreground">Professional Billing</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex flex-1 flex-col">
                    <ul role="list" className="flex flex-1 flex-col gap-y-7">
                        <li>
                            <ul role="list" className="-mx-2 space-y-2">
                                {navigation.map((item) => {
                                    const isActive = pathname === item.href
                                    return (
                                        <li key={item.name}>
                                            <Link
                                                href={item.href}
                                                className={cn(
                                                    "group flex gap-x-3 rounded-xl p-3 text-sm font-semibold leading-6 transition-all duration-200",
                                                    isActive
                                                        ? 'gradient-primary text-white shadow-glow-sm'
                                                        : 'text-muted-foreground hover:text-foreground hover:bg-accent/50 hover:scale-[1.02]'
                                                )}
                                            >
                                                <item.icon
                                                    className={cn(
                                                        "h-6 w-6 shrink-0 transition-all duration-200",
                                                        isActive
                                                            ? 'text-white'
                                                            : 'text-muted-foreground group-hover:text-foreground group-hover:scale-110'
                                                    )}
                                                    aria-hidden="true"
                                                />
                                                {item.name}
                                            </Link>
                                        </li>
                                    )
                                })}
                            </ul>
                        </li>

                        {/* Sign Out Button */}
                        <li className="mt-auto">
                            <button
                                onClick={handleSignOut}
                                className="group -mx-2 flex gap-x-3 rounded-xl p-3 text-sm font-semibold leading-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10 w-full transition-all duration-200 hover:scale-[1.02]"
                            >
                                <LogOut
                                    className="h-6 w-6 shrink-0 text-muted-foreground group-hover:text-destructive transition-all duration-200 group-hover:scale-110"
                                    aria-hidden="true"
                                />
                                Sign out
                            </button>
                        </li>
                    </ul>
                </nav>
            </div>
        </div>
    )
}
