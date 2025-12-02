import { SupabaseClient } from '@supabase/supabase-js'
import { BaseRepository } from './base.repository'
import { Client } from '@/types/client'
import { logger } from '@/lib/logger'
import { DatabaseError } from '@/lib/errors'

export class ClientRepository extends BaseRepository<Client> {
    constructor(supabase: SupabaseClient) {
        super(supabase, 'clients')
    }

    /**
     * Find all clients for a specific user
     */
    async findByUserId(userId: string): Promise<Client[]> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false })

            if (error) {
                logger.error('Error fetching clients by user ID', error, { userId })
                throw new DatabaseError('Failed to fetch clients')
            }

            return data as Client[]
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in findByUserId', error, { userId })
            throw new DatabaseError('Failed to fetch clients')
        }
    }

    /**
     * Create a client with user_id
     */
    async createForUser(userId: string, data: Omit<Client, 'id' | 'user_id' | 'created_at'>): Promise<Client> {
        return this.create({
            ...data,
            user_id: userId,
        } as Partial<Client>)
    }

    /**
     * Check if client belongs to user
     */
    async belongsToUser(clientId: string, userId: string): Promise<boolean> {
        try {
            const { data, error } = await this.supabase
                .from(this.tableName)
                .select('id')
                .eq('id', clientId)
                .eq('user_id', userId)
                .single()

            if (error) {
                if (error.code === 'PGRST116') {
                    return false
                }
                logger.error('Error checking client ownership', error, { clientId, userId })
                throw new DatabaseError('Failed to verify client ownership')
            }

            return !!data
        } catch (error) {
            if (error instanceof DatabaseError) throw error
            logger.error('Unexpected error in belongsToUser', error, { clientId, userId })
            throw new DatabaseError('Failed to verify client ownership')
        }
    }
}
