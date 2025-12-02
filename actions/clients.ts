'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { CreateClientInput, UpdateClientInput } from '@/types/client'

export async function getClients() {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) {
        throw new Error(error.message)
    }

    return data
}

export async function createClientAction(input: CreateClientInput) {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('User not authenticated')
    }

    const { error } = await supabase.from('clients').insert({
        ...input,
        user_id: user.id,
    })

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath('/clients')
    revalidateTag('clients')
}

export async function updateClientAction(input: UpdateClientInput) {
    const supabase = await createClient()
    const { id, ...updates } = input

    const { error } = await supabase
        .from('clients')
        .update(updates)
        .eq('id', id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath('/clients')
    revalidateTag('clients')
}

export async function deleteClientAction(id: string) {
    const supabase = await createClient()

    const { error } = await supabase.from('clients').delete().eq('id', id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath('/clients')
    revalidateTag('clients')
}
