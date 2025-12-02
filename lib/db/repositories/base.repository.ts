import { SupabaseClient } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'
import { DatabaseError, NotFoundError } from '@/lib/errors'

/**
 * Base repository with common CRUD operations
 */
export abstract class BaseRepository<T> {
    constructor(
        protected supabase: SupabaseClient,
        protected tableName: string
    ) { }

    /**
     * Find all records
     */
    async findAll(orderBy?: { column: string; ascending?: boolean }): Promise<T[]> {
        try {
            let query = this.supabase.from(this.tableName).select('*')

            if (orderBy) {
                query = query.order(orderBy.column, { ascending: orderBy.ascending ?? false })
            }

            const { data, error } = await query

            if (error) {
                logger.error(`Error fetching all ${this.tableName}`, error)
                throw new DatabaseError(`Failed to fetch ${this.tableName}`)
            }

            return data as T[]
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error(`Unexpected error in findAll for ${this.tableName}`, error)
            throw new DatabaseError(`Failed to fetch ${this.tableName}`)
        }
    }

    /**
     * Find record by ID
     */
    async findById(id: string): Promise<T | null> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*')
                .eq('id', id)
                .single()

            if (error) {
                if (error.code === 'PGRST116') {
                    // Not found
                    return null
                }
                logger.error(`Error fetching ${this.tableName} by ID`, error, { id })
                throw new DatabaseError(`Failed to fetch ${this.tableName}`)
            }

            return data as T
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error(`Unexpected error in findById for ${this.tableName}`, error, { id })
            throw new DatabaseError(`Failed to fetch ${this.tableName}`)
        }
    }

    /**
     * Create a new record
     */
    async create(data: Partial<T>): Promise<T> {
        try {
            const { data: created, error } = await this.supabase
                .from(this.tableName)
                .insert(data)
                .select()
                .single()

            if (error) {
                logger.error(`Error creating ${this.tableName}`, error, { data })
                throw new DatabaseError(`Failed to create ${this.tableName}`)
            }

            return created as T
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error(`Unexpected error in create for ${this.tableName}`, error, { data })
            throw new DatabaseError(`Failed to create ${this.tableName}`)
        }
    }

    /**
     * Update a record by ID
     */
    async update(id: string, data: Partial<T>): Promise<T> {
        try {
            const { data: updated, error } = await this.supabase
                .from(this.tableName)
                .update(data)
                .eq('id', id)
                .select()
                .single()

            if (error) {
                if (error.code === 'PGRST116') {
                    throw new NotFoundError(this.tableName)
                }
                logger.error(`Error updating ${this.tableName}`, error, { id, data })
                throw new DatabaseError(`Failed to update ${this.tableName}`)
            }

            return updated as T
        } catch (error) {
            if (error instanceof DatabaseError || error instanceof NotFoundError) throw error
            logger.error(`Unexpected error in update for ${this.tableName}`, error, { id, data })
            throw new DatabaseError(`Failed to update ${this.tableName}`)
        }
    }

    /**
     * Delete a record by ID
     */
    async delete(id: string): Promise<void> {
        try {
            const { error } = await this.supabase
                .from(this.tableName)
                .delete()
                .eq('id', id)

            if (error) {
                logger.error(`Error deleting ${this.tableName}`, error, { id })
                throw new DatabaseError(`Failed to delete ${this.tableName}`)
            }
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error(`Unexpected error in delete for ${this.tableName}`, error, { id })
            throw new DatabaseError(`Failed to delete ${this.tableName}`)
        }
    }
}
