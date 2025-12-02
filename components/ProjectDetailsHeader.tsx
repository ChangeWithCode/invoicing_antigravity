'use client'

import { useState } from 'react'
import { Plus, ArrowLeft } from 'lucide-react'
import TaskForm from '@/components/TaskForm'
import { Project } from '@/types/project'
import Link from 'next/link'

export default function ProjectDetailsHeader({ project }: { project: Project }) {
    const [isFormOpen, setIsFormOpen] = useState(false)

    return (
        <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Link href="/projects" className="hover:text-gray-900 flex items-center gap-1">
                            <ArrowLeft className="h-4 w-4" />
                            Projects
                        </Link>
                        <span>/</span>
                        <span>{project.client?.name}</span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">{project.name}</h1>
                    {project.description && (
                        <p className="text-gray-500">{project.description}</p>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">Hourly Rate</div>
                        <div className="text-2xl font-bold text-indigo-600">${project.hourly_rate}</div>
                    </div>
                    <div className="h-8 w-px bg-gray-200 mx-2"></div>
                    <button
                        onClick={() => setIsFormOpen(true)}
                        className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Log Task
                    </button>
                </div>
            </div>

            <TaskForm
                projectId={project.id}
                open={isFormOpen}
                onOpenChange={setIsFormOpen}
            />
        </>
    )
}
