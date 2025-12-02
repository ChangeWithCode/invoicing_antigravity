import { SupabaseClient } from '@supabase/supabase-js'
import { BaseRepository } from './base.repository'
import { Task } from '@/types/project'
import { logger } from '@/lib/logger'
import { DatabaseError } from '@/lib/errors'

export class TaskRepository extends BaseRepository<Task> {
    constructor(supabase: SupabaseClient) {
        super(supabase, 'tasks')
    }

    /**
     * Find all tasks with project information
     */
    async findAllWithProject(): Promise<Task[]> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*, project:projects(name, client:clients(name))')
                .order('created_at', { ascending: false })

            if (error) {
                logger.error('Error fetching tasks with project', error)
                throw new DatabaseError('Failed to fetch tasks')
            }

            return data as Task[]
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findAllWithProject', error)
            throw new DatabaseError('Failed to fetch tasks')
        }
    }

    /**
     * Find tasks by project ID
     */
    async findByProjectId(projectId: string): Promise<Task[]> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*')
                .eq('project_id', projectId)
                .order('created_at', { ascending: false })

            if (error) {
                logger.error('Error fetching tasks by project ID', error, { projectId })
                throw new DatabaseError('Failed to fetch tasks')
            }

            return data as Task[]
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findByProjectId', error, { projectId })
            throw new DatabaseError('Failed to fetch tasks')
        }
    }

    /**
     * Find pending tasks
     */
    async findPending(): Promise<Task[]> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*, project:projects(name, client:clients(name))')
                .eq('status', 'pending')
                .order('created_at', { ascending: false })

            if (error) {
                logger.error('Error fetching pending tasks', error)
                throw new DatabaseError('Failed to fetch pending tasks')
            }

            return data as Task[]
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findPending', error)
            throw new DatabaseError('Failed to fetch pending tasks')
        }
    }
}
