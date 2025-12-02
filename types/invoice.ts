export interface Invoice {
    id: string
    client_id: string
    issue_date: string
    due_date: string | null
    status: 'draft' | 'sent' | 'paid'
    total_amount: number
    created_at: string
    client?: {
        name: string
        email: string | null
        address: string | null
        currency: string
    }
    items?: InvoiceItem[]
}

export interface InvoiceItem {
    id: string
    invoice_id: string
    description: string
    quantity: number
    unit_price: number
    amount: number
    created_at: string
}

export interface CreateInvoiceInput {
    client_id: string
    issue_date: string
    due_date?: string
    status?: 'draft' | 'sent' | 'paid'
    items?: Omit<InvoiceItem, 'id' | 'invoice_id' | 'created_at' | 'amount'>[]
}

export interface UpdateInvoiceInput extends Partial<Omit<CreateInvoiceInput, 'items'>> {
    id: string
}

export interface CreateInvoiceItemInput {
    invoice_id: string
    description: string
    quantity: number
    unit_price: number
}
