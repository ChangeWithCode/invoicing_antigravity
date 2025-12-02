'use client'

import { useState, useTransition } from 'react'
import { getProjects, getProject } from '@/actions/projects'
import { Project } from '@/types/project'
import { logger } from '@/lib/logger'

export function useProjects() {
    const [projects, setProjects] = useState<Project[]>([])
    const [error, setError] = useState<Error | null>(null)
    const [isPending, startTransition] = useTransition()

    const fetchProjects = () => {
        startTransition(async () => {
            const result = await getProjects()
            if (result.success) {
                setProjects(result.data)
                setError(null)
            } else {
                setError(result.error)
                logger.error('Failed to fetch projects in hook', result.error)
            }
        })
    }

    return {
        projects,
        error,
        isLoading: isPending,
        fetchProjects,
        refetch: fetchProjects,
    }
}

export function useProject(id: string) {
    const [project, setProject] = useState<Project | null>(null)
    const [error, setError] = useState<Error | null>(null)
    const [isPending, startTransition] = useTransition()

    const fetchProject = () => {
        startTransition(async () => {
            const result = await getProject(id)
            if (result.success) {
                setProject(result.data)
                setError(null)
            } else {
                setError(result.error)
                logger.error('Failed to fetch project in hook', result.error)
            }
        })
    }

    return {
        project,
        error,
        isLoading: isPending,
        fetchProject,
        refetch: fetchProject,
    }
}
