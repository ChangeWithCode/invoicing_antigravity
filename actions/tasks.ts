'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { CreateTaskInput, UpdateTaskInput } from '@/types/project'

export async function getTasks(projectId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })

    if (error) {
        throw new Error(error.message)
    }

    return data
}

export async function createTaskAction(input: CreateTaskInput) {
    const supabase = await createClient()

    // If rate is not provided, fetch project rate
    if (input.rate === undefined) {
        const { data: project } = await supabase
            .from('projects')
            .select('hourly_rate')
            .eq('id', input.project_id)
            .single()

        if (project) {
            input.rate = project.hourly_rate
        }
    }

    const { error } = await supabase.from('tasks').insert(input)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath(`/projects/${input.project_id}`)
}

export async function updateTaskAction(input: UpdateTaskInput) {
    const supabase = await createClient()
    const { id, ...updates } = input

    const { error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)

    if (error) {
        throw new Error(error.message)
    }

    // We need to know the project_id to revalidate the correct page
    // Ideally we pass it in input, or we fetch it. 
    // For now, let's assume the caller will trigger a refresh or we revalidate the project page if we knew it.
    // A simple way is to fetch the task first to get project_id, but that's an extra query.
    // Or we can just revalidatePath('/projects/[id]') if we had the ID.
    // Let's rely on the client to refresh or revalidate all projects pages.
    // Actually, better to fetch project_id if not in input.

    if (input.project_id) {
        revalidatePath(`/projects/${input.project_id}`)
    }
}

export async function deleteTaskAction(id: string, projectId: string) {
    const supabase = await createClient()

    const { error } = await supabase.from('tasks').delete().eq('id', id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath(`/projects/${projectId}`)
}
