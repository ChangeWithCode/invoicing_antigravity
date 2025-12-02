/**
 * Simple in-memory cache with TTL support
 */

interface CacheEntry<T> {
    data: T
    expiresAt: number
}

class Cache {
    private cache = new Map<string, CacheEntry<unknown>>()

    /**
     * Set a value in cache with TTL
     */
    set<T>(key: string, data: T, ttl: number): void {
        this.cache.set(key, {
            data,
            expiresAt: Date.now() + ttl,
        })
    }

    /**
     * Get a value from cache
     */
    get<T>(key: string): T | null {
        const entry = this.cache.get(key) as CacheEntry<T> | undefined

        if (!entry) {
            return null
        }

        // Check if expired
        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key)
            return null
        }

        return entry.data
    }

    /**
     * Delete a value from cache
     */
    delete(key: string): void {
        this.cache.delete(key)
    }

    /**
     * Delete all keys matching a pattern
     */
    deletePattern(pattern: string): void {
        const regex = new RegExp(pattern)
        for (const key of this.cache.keys()) {
            if (regex.test(key)) {
                this.cache.delete(key)
            }
        }
    }

    /**
     * Clear all cache
     */
    clear(): void {
        this.cache.clear()
    }

    /**
     * Get cache size
     */
    size(): number {
        return this.cache.size
    }
}

export const cache = new Cache()

/**
 * Cache key builders
 */
export const cacheKeys = {
    clients: {
        all: () => 'clients:all',
        byId: (id: string) => `clients:${id}`,
    },
    projects: {
        all: () => 'projects:all',
        byId: (id: string) => `projects:${id}`,
        byClient: (clientId: string) => `projects:client:${clientId}`,
    },
    invoices: {
        all: () => 'invoices:all',
        byId: (id: string) => `invoices:${id}`,
        byClient: (clientId: string) => `invoices:client:${clientId}`,
    },
    tasks: {
        all: () => 'tasks:all',
        byId: (id: string) => `tasks:${id}`,
        byProject: (projectId: string) => `tasks:project:${projectId}`,
    },
}
