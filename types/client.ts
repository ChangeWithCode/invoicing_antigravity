export interface Client {
    id: string
    user_id: string
    name: string
    email: string | null
    address: string | null
    currency: string
    created_at: string
}

export interface CreateClientInput {
    name: string
    email?: string
    address?: string
    currency?: string
}

export interface UpdateClientInput extends Partial<CreateClientInput> {
    id: string
}
