import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'
import { AuthProvider } from '@/components/providers/AuthProvider'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <AuthProvider>
            <div className="min-h-screen bg-background">
                <Sidebar />
                <div className="lg:pl-72">
                    <Header />
                    <main className="p-6">
                        {children}
                    </main>
                </div>
            </div>
        </AuthProvider>
    )
}
