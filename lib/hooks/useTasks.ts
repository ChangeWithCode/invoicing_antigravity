'use client'

import { useState, useTransition } from 'react'
import { getTasks } from '@/actions/tasks'
import { Task } from '@/types/project'
import { logger } from '@/lib/logger'

export function useTasks(projectId: string) {
    const [tasks, setTasks] = useState<Task[]>([])
    const [error, setError] = useState<Error | null>(null)
    const [isPending, startTransition] = useTransition()

    const fetchTasks = () => {
        startTransition(async () => {
            const result = await getTasks(projectId)
            if (result.success) {
                setTasks(result.data)
                setError(null)
            } else {
                setError(result.error)
                logger.error('Failed to fetch tasks in hook', result.error)
            }
        })
    }

    return {
        tasks,
        error,
        isLoading: isPending,
        fetchTasks,
        refetch: fetchTasks,
    }
}
