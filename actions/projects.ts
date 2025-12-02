'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { CreateProjectInput, UpdateProjectInput } from '@/types/project'

export async function getProjects() {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('projects')
        .select('*, client:clients(name)')
        .order('created_at', { ascending: false })

    if (error) {
        throw new Error(error.message)
    }

    return data
}

export async function getProject(id: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('projects')
        .select('*, client:clients(name)')
        .eq('id', id)
        .single()

    if (error) {
        throw new Error(error.message)
    }

    return data
}

export async function createProjectAction(input: CreateProjectInput) {
    const supabase = await createClient()

    const { error } = await supabase.from('projects').insert(input)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath('/projects')
    revalidateTag('projects')
}

export async function updateProjectAction(input: UpdateProjectInput) {
    const supabase = await createClient()
    const { id, ...updates } = input

    const { error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath('/projects')
    revalidatePath(`/projects/${id}`)
    revalidateTag('projects')
    revalidateTag(`project-${id}`)
}

export async function deleteProjectAction(id: string) {
    const supabase = await createClient()

    const { error } = await supabase.from('projects').delete().eq('id', id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath('/projects')
    revalidateTag('projects')
}
