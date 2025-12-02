import { NextRequest, NextResponse } from 'next/server'
import ReactPDF from '@react-pdf/renderer'
import { createClient } from '@/utils/supabase/server'
import InvoicePDF from '@/components/InvoicePDF'
import { createElement } from 'react'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params

        // Check authentication
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        // Fetch invoice data with items
        const { data: invoice, error: invoiceError } = await supabase
            .from('invoices')
            .select('*, client:clients(*), items:invoice_items(*)')
            .eq('id', id)
            .single()

        if (invoiceError || !invoice) {
            return NextResponse.json(
                { error: 'Invoice not found' },
                { status: 404 }
            )
        }

        // Generate PDF stream using createElement
        // InvoicePDF returns a Document, so we can pass it directly
        const pdfDocument = createElement(InvoicePDF, { invoice }) as any
        const stream = await ReactPDF.renderToStream(pdfDocument)

        // Convert stream to buffer
        const chunks: Buffer[] = []
        for await (const chunk of stream) {
            chunks.push(Buffer.from(chunk))
        }
        const buffer = Buffer.concat(chunks)

        // Return PDF as response
        return new NextResponse(buffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="invoice-${id.slice(0, 8)}.pdf"`,
                'Content-Length': buffer.length.toString(),
            },
        })
    } catch (error) {
        console.error('PDF generation error:', error)
        return NextResponse.json(
            { error: 'Failed to generate PDF', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        )
    }
}
