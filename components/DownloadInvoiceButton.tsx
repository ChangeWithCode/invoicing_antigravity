'use client'

import { Download } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export default function DownloadInvoiceButton({ invoiceId }: { invoiceId: string }) {
    const [downloading, setDownloading] = useState(false)

    const handleDownload = async () => {
        setDownloading(true)
        try {
            const response = await fetch(`/api/invoices/${invoiceId}/pdf`)
            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `invoice-${invoiceId.slice(0, 8)}.pdf`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)
        } catch (error) {
            console.error('Download failed:', error)
        } finally {
            setTimeout(() => setDownloading(false), 1000)
        }
    }

    return (
        <Button
            onClick={handleDownload}
            variant="gradient"
            loading={downloading}
            className="gap-2"
        >
            <Download className="h-4 w-4" />
            {downloading ? 'Downloading...' : 'Download PDF'}
        </Button>
    )
}
