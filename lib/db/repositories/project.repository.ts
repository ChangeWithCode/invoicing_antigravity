import { SupabaseClient } from '@supabase/supabase-js'
import { BaseRepository } from './base.repository'
import { Project } from '@/types/project'
import { logger } from '@/lib/logger'
import { DatabaseError } from '@/lib/errors'

export class ProjectRepository extends BaseRepository<Project> {
    constructor(supabase: SupabaseClient) {
        super(supabase, 'projects')
    }

    /**
     * Find all projects with client information
     */
    async findAllWithClient(): Promise<Project[]> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*, client:clients(name)')
                .order('created_at', { ascending: false })

            if (error) {
                logger.error('Error fetching projects with client', error)
                throw new DatabaseError('Failed to fetch projects')
            }

            return data as Project[]
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findAllWithClient', error)
            throw new DatabaseError('Failed to fetch projects')
        }
    }

    /**
     * Find project by ID with client information
     */
    async findByIdWithClient(id: string): Promise<Project | null> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*, client:clients(name)')
                .eq('id', id)
                .single()

            if (error) {
                if (error.code === 'PGRST116') {
                    return null
                }
                logger.error('Error fetching project by ID with client', error, { id })
                throw new DatabaseError('Failed to fetch project')
            }

            return data as Project
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findByIdWithClient', error, { id })
            throw new DatabaseError('Failed to fetch project')
        }
    }

    /**
     * Find projects by client ID
     */
    async findByClientId(clientId: string): Promise<Project[]> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*')
                .eq('client_id', clientId)
                .order('created_at', { ascending: false })

            if (error) {
                logger.error('Error fetching projects by client ID', error, { clientId })
                throw new DatabaseError('Failed to fetch projects')
            }

            return data as Project[]
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findByClientId', error, { clientId })
            throw new DatabaseError('Failed to fetch projects')
        }
    }

    /**
     * Find active projects
     */
    async findActive(): Promise<Project[]> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*, client:clients(name)')
                .eq('status', 'active')
                .order('created_at', { ascending: false })

            if (error) {
                logger.error('Error fetching active projects', error)
                throw new DatabaseError('Failed to fetch active projects')
            }

            return data as Project[]
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findActive', error)
            throw new DatabaseError('Failed to fetch active projects')
        }
    }
}
