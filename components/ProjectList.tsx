'use client'

import { useState } from 'react'
import { Project } from '@/types/project'
import { Client } from '@/types/client'
import { MoreHorizontal, Pencil, Trash, ArrowRight } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import ProjectForm from './ProjectForm'
import { deleteProjectAction } from '@/actions/projects'
import Link from 'next/link'

export default function ProjectList({ projects, clients }: { projects: Project[], clients: Client[] }) {
    const [editingProject, setEditingProject] = useState<Project | null>(null)
    const [isFormOpen, setIsFormOpen] = useState(false)

    const handleEdit = (project: Project) => {
        setEditingProject(project)
        setIsFormOpen(true)
    }

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this project?')) {
            await deleteProjectAction(id)
        }
    }

    return (
        <>
            <div className="glass overflow-hidden rounded-xl shadow-sm">
                <table className="min-w-full divide-y divide-border">
                    <thead className="bg-muted/50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Project
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Client
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Hourly Rate
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                Status
                            </th>
                            <th scope="col" className="relative px-6 py-3">
                                <span className="sr-only">Actions</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-transparent">
                        {projects.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-sm text-muted-foreground">
                                    No projects found. Create one to start tracking tasks.
                                </td>
                            </tr>
                        ) : (
                            projects.map((project) => (
                                <tr key={project.id} className="group hover:bg-muted/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <Link href={`/projects/${project.id}`} className="block">
                                            <div className="text-sm font-medium text-primary group-hover:text-primary/80 transition-colors">
                                                {project.name}
                                            </div>
                                            <div className="text-sm text-muted-foreground truncate max-w-xs">{project.description}</div>
                                        </Link>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-sm text-muted-foreground">
                                        {project.client?.name}
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-sm text-muted-foreground">
                                        ${project.hourly_rate}/hr
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-sm">
                                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${project.status === 'active' ? 'bg-green-500/10 text-green-500' :
                                            project.status === 'completed' ? 'bg-blue-500/10 text-blue-500' :
                                                'bg-gray-500/10 text-gray-500'
                                            }`}>
                                            {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={`/projects/${project.id}`} className="text-muted-foreground hover:text-primary transition-colors">
                                                <ArrowRight className="h-5 w-5" />
                                            </Link>
                                            <DropdownMenu.Root>
                                                <DropdownMenu.Trigger asChild>
                                                    <button className="text-muted-foreground hover:text-foreground transition-colors">
                                                        <MoreHorizontal className="h-5 w-5" />
                                                    </button>
                                                </DropdownMenu.Trigger>
                                                <DropdownMenu.Portal>
                                                    <DropdownMenu.Content
                                                        className="min-w-[160px] rounded-md border border-border bg-popover p-1 shadow-md animate-in fade-in-80 zoom-in-95"
                                                        sideOffset={5}
                                                    >
                                                        <DropdownMenu.Item
                                                            className="group flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm text-foreground outline-none hover:bg-accent hover:text-accent-foreground"
                                                            onSelect={() => handleEdit(project)}
                                                        >
                                                            <Pencil className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenu.Item>
                                                        <DropdownMenu.Item
                                                            className="group flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm text-destructive outline-none hover:bg-destructive/10"
                                                            onSelect={() => handleDelete(project.id)}
                                                        >
                                                            <Trash className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenu.Item>
                                                    </DropdownMenu.Content>
                                                </DropdownMenu.Portal>
                                            </DropdownMenu.Root>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <ProjectForm
                project={editingProject || undefined}
                clients={clients}
                open={isFormOpen}
                onOpenChange={(open) => {
                    setIsFormOpen(open)
                    if (!open) setEditingProject(null)
                }}
            />
        </>
    )
}
