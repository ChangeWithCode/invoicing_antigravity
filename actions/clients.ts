'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { ClientRepository } from '@/lib/db/repositories/client.repository'
import { createClientSchema, updateClientSchema } from '@/lib/validations/client.schema'
import { logger } from '@/lib/logger'
import { AuthenticationError, ValidationError, success, failure, Result, getErrorMessage } from '@/lib/errors'
import { cache, cacheKeys } from '@/lib/db/cache'
import { CACHE_TTL, SUCCESS_MESSAGES } from '@/lib/constants'
import { Client } from '@/types/client'

export async function getClients(): Promise<Result<Client[]>> {
    try {
        // Check cache first
        const cached = cache.get<Client[]>(cacheKeys.clients.all())
        if (cached) {
            logger.debug('Returning cached clients')
            return success(cached)
        }

        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            throw new AuthenticationError()
        }

        const repository = new ClientRepository(supabase)
        const clients = await repository.findByUserId(user.id)

        // Cache the results
        cache.set(cacheKeys.clients.all(), clients, CACHE_TTL.MEDIUM)

        logger.info('Fetched clients successfully', { count: clients.length })
        return success(clients)
    } catch (error) {
        logger.error('Failed to fetch clients', error)
        return failure(error as Error)
    }
}

export async function createClientAction(input: unknown): Promise<Result<{ message: string }>> {
    try {
        // Validate input
        const validatedInput = createClientSchema.parse(input)

        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            throw new AuthenticationError()
        }

        const repository = new ClientRepository(supabase)

        // Transform undefined to null for database
        const clientData = {
            name: validatedInput.name,
            email: validatedInput.email ?? null,
            address: validatedInput.address ?? null,
            currency: validatedInput.currency,
        }

        const client = await repository.createForUser(user.id, clientData)

        // Invalidate cache
        cache.delete(cacheKeys.clients.all())

        // Revalidate paths
        revalidatePath('/clients')

        logger.info('Client created successfully', { clientId: client.id })
        return success({ message: SUCCESS_MESSAGES.CLIENT_CREATED })
    } catch (error) {
        if (error instanceof ValidationError) {
            logger.warn('Client validation failed', { error: getErrorMessage(error) })
            return failure(error)
        }
        logger.error('Failed to create client', error)
        return failure(error as Error)
    }
}

export async function updateClientAction(input: unknown): Promise<Result<{ message: string }>> {
    try {
        // Validate input
        const validatedInput = updateClientSchema.parse(input)
        const { id, ...updates } = validatedInput

        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            throw new AuthenticationError()
        }

        const repository = new ClientRepository(supabase)

        // Verify ownership
        const belongsToUser = await repository.belongsToUser(id, user.id)
        if (!belongsToUser) {
            throw new ValidationError('Client not found or access denied')
        }

        await repository.update(id, updates)

        // Invalidate cache
        cache.delete(cacheKeys.clients.all())
        cache.delete(cacheKeys.clients.byId(id))

        // Revalidate paths
        revalidatePath('/clients')

        logger.info('Client updated successfully', { clientId: id })
        return success({ message: SUCCESS_MESSAGES.CLIENT_UPDATED })
    } catch (error) {
        if (error instanceof ValidationError) {
            logger.warn('Client update validation failed', { error: getErrorMessage(error) })
            return failure(error)
        }
        logger.error('Failed to update client', error)
        return failure(error as Error)
    }
}

export async function deleteClientAction(id: string): Promise<Result<{ message: string }>> {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            throw new AuthenticationError()
        }

        const repository = new ClientRepository(supabase)

        // Verify ownership
        const belongsToUser = await repository.belongsToUser(id, user.id)
        if (!belongsToUser) {
            throw new ValidationError('Client not found or access denied')
        }

        await repository.delete(id)

        // Invalidate cache
        cache.deletePattern('clients:')

        // Revalidate paths
        revalidatePath('/clients')

        logger.info('Client deleted successfully', { clientId: id })
        return success({ message: SUCCESS_MESSAGES.CLIENT_DELETED })
    } catch (error) {
        logger.error('Failed to delete client', error)
        return failure(error as Error)
    }
}
