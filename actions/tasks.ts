'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { TaskRepository } from '@/lib/db/repositories/task.repository'
import { createTaskSchema, updateTaskSchema } from '@/lib/validations/project.schema'
import { logger } from '@/lib/logger'
import { ValidationError, success, failure, Result, getErrorMessage } from '@/lib/errors'
import { cache, cacheKeys } from '@/lib/db/cache'
import { CACHE_TTL, SUCCESS_MESSAGES } from '@/lib/constants'
import { Task } from '@/types/project'

export async function getTasks(projectId: string): Promise<Result<Task[]>> {
    try {
        // Check cache first
        const cached = cache.get<Task[]>(cacheKeys.tasks.byProject(projectId))
        if (cached) {
            logger.debug('Returning cached tasks', { projectId })
            return success(cached)
        }

        const supabase = await createClient()
        const repository = new TaskRepository(supabase)
        const tasks = await repository.findByProjectId(projectId)

        // Cache the results
        cache.set(cacheKeys.tasks.byProject(projectId), tasks, CACHE_TTL.SHORT)

        logger.info('Fetched tasks successfully', { projectId, count: tasks.length })
        return success(tasks)
    } catch (error) {
        logger.error('Failed to fetch tasks', error, { projectId })
        return failure(error as Error)
    }
}

export async function createTaskAction(input: unknown): Promise<Result<{ message: string }>> {
    try {
        // Validate input
        const validatedInput = createTaskSchema.parse(input)

        const supabase = await createClient()

        // If rate is not provided, fetch project rate
        let taskRate = validatedInput.rate
        if (taskRate === undefined) {
            const { data: project } = await supabase
                .from('projects')
                .select('hourly_rate')
                .eq('id', validatedInput.project_id)
                .single()

            if (project?.hourly_rate) {
                taskRate = project.hourly_rate
            }
        }

        const repository = new TaskRepository(supabase)
        const task = await repository.create({
            ...validatedInput,
            rate: taskRate ?? null,
        })

        // Invalidate cache
        cache.delete(cacheKeys.tasks.byProject(validatedInput.project_id))

        // Revalidate paths
        revalidatePath(`/projects/${validatedInput.project_id}`)

        logger.info('Task created successfully', { taskId: task.id, projectId: validatedInput.project_id })
        return success({ message: SUCCESS_MESSAGES.TASK_CREATED })
    } catch (error) {
        if (error instanceof ValidationError) {
            logger.warn('Task validation failed', { error: getErrorMessage(error) })
            return failure(error)
        }
        logger.error('Failed to create task', error)
        return failure(error as Error)
    }
}

export async function updateTaskAction(input: unknown): Promise<Result<{ message: string }>> {
    try {
        // Validate input
        const validatedInput = updateTaskSchema.parse(input)
        const { id, ...updates } = validatedInput

        const supabase = await createClient()
        const repository = new TaskRepository(supabase)
        await repository.update(id, updates)

        // If project_id is in the input, invalidate cache and revalidate
        if (validatedInput.project_id) {
            cache.delete(cacheKeys.tasks.byProject(validatedInput.project_id))
            revalidatePath(`/projects/${validatedInput.project_id}`)
        }

        logger.info('Task updated successfully', { taskId: id })
        return success({ message: SUCCESS_MESSAGES.TASK_UPDATED })
    } catch (error) {
        if (error instanceof ValidationError) {
            logger.warn('Task update validation failed', { error: getErrorMessage(error) })
            return failure(error)
        }
        logger.error('Failed to update task', error)
        return failure(error as Error)
    }
}

export async function deleteTaskAction(id: string, projectId: string): Promise<Result<{ message: string }>> {
    try {
        const supabase = await createClient()
        const repository = new TaskRepository(supabase)
        await repository.delete(id)

        // Invalidate cache
        cache.delete(cacheKeys.tasks.byProject(projectId))

        // Revalidate paths
        revalidatePath(`/projects/${projectId}`)

        logger.info('Task deleted successfully', { taskId: id, projectId })
        return success({ message: SUCCESS_MESSAGES.TASK_DELETED })
    } catch (error) {
        logger.error('Failed to delete task', error)
        return failure(error as Error)
    }
}

