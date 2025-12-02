'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { ProjectRepository } from '@/lib/db/repositories/project.repository'
import { createProjectSchema, updateProjectSchema } from '@/lib/validations/project.schema'
import { logger } from '@/lib/logger'
import { AuthenticationError, ValidationError, success, failure, Result, getErrorMessage } from '@/lib/errors'
import { cache, cacheKeys } from '@/lib/db/cache'
import { CACHE_TTL, SUCCESS_MESSAGES } from '@/lib/constants'
import { Project } from '@/types/project'

export async function getProjects(): Promise<Result<Project[]>> {
    try {
        // Check cache first
        const cached = cache.get<Project[]>(cacheKeys.projects.all())
        if (cached) {
            logger.debug('Returning cached projects')
            return success(cached)
        }

        const supabase = await createClient()
        const repository = new ProjectRepository(supabase)
        const projects = await repository.findAllWithClient()

        // Cache the results
        cache.set(cacheKeys.projects.all(), projects, CACHE_TTL.MEDIUM)

        logger.info('Fetched projects successfully', { count: projects.length })
        return success(projects)
    } catch (error) {
        logger.error('Failed to fetch projects', error)
        return failure(error as Error)
    }
}

export async function getProject(id: string): Promise<Result<Project | null>> {
    try {
        // Check cache first
        const cached = cache.get<Project>(cacheKeys.projects.byId(id))
        if (cached) {
            logger.debug('Returning cached project', { projectId: id })
            return success(cached)
        }

        const supabase = await createClient()
        const repository = new ProjectRepository(supabase)
        const project = await repository.findByIdWithClient(id)

        if (project) {
            // Cache the result
            cache.set(cacheKeys.projects.byId(id), project, CACHE_TTL.MEDIUM)
        }

        logger.info('Fetched project successfully', { projectId: id })
        return success(project)
    } catch (error) {
        logger.error('Failed to fetch project', error, { projectId: id })
        return failure(error as Error)
    }
}

export async function createProjectAction(input: unknown): Promise<Result<{ message: string }>> {
    try {
        // Validate input
        const validatedInput = createProjectSchema.parse(input)

        const supabase = await createClient()
        const repository = new ProjectRepository(supabase)
        const project = await repository.create(validatedInput)

        // Invalidate cache
        cache.delete(cacheKeys.projects.all())

        // Revalidate paths
        revalidatePath('/projects')

        logger.info('Project created successfully', { projectId: project.id })
        return success({ message: SUCCESS_MESSAGES.PROJECT_CREATED })
    } catch (error) {
        if (error instanceof ValidationError) {
            logger.warn('Project validation failed', { error: getErrorMessage(error) })
            return failure(error)
        }
        logger.error('Failed to create project', error)
        return failure(error as Error)
    }
}

export async function updateProjectAction(input: unknown): Promise<Result<{ message: string }>> {
    try {
        // Validate input
        const validatedInput = updateProjectSchema.parse(input)
        const { id, ...updates } = validatedInput

        const supabase = await createClient()
        const repository = new ProjectRepository(supabase)
        await repository.update(id, updates)

        // Invalidate cache
        cache.delete(cacheKeys.projects.all())
        cache.delete(cacheKeys.projects.byId(id))

        // Revalidate paths
        revalidatePath('/projects')
        revalidatePath(`/projects/${id}`)

        logger.info('Project updated successfully', { projectId: id })
        return success({ message: SUCCESS_MESSAGES.PROJECT_UPDATED })
    } catch (error) {
        if (error instanceof ValidationError) {
            logger.warn('Project update validation failed', { error: getErrorMessage(error) })
            return failure(error)
        }
        logger.error('Failed to update project', error)
        return failure(error as Error)
    }
}

export async function deleteProjectAction(id: string): Promise<Result<{ message: string }>> {
    try {
        const supabase = await createClient()
        const repository = new ProjectRepository(supabase)
        await repository.delete(id)

        // Invalidate cache
        cache.deletePattern('projects:')

        // Revalidate paths
        revalidatePath('/projects')

        logger.info('Project deleted successfully', { projectId: id })
        return success({ message: SUCCESS_MESSAGES.PROJECT_DELETED })
    } catch (error) {
        logger.error('Failed to delete project', error)
        return failure(error as Error)
    }
}
