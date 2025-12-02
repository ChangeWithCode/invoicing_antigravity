'use client'

import { useState } from 'react'
import { Task } from '@/types/project'
import { MoreHorizontal, Pencil, Trash } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import TaskForm from './TaskForm'
import { deleteTaskAction } from '@/actions/tasks'

export default function TaskList({ tasks, projectId }: { tasks: Task[], projectId: string }) {
    const [editingTask, setEditingTask] = useState<Task | null>(null)
    const [isFormOpen, setIsFormOpen] = useState(false)

    const handleEdit = (task: Task) => {
        setEditingTask(task)
        setIsFormOpen(true)
    }

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this task?')) {
            await deleteTaskAction(id, projectId)
        }
    }

    return (
        <>
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Description
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Hours
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Rate
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Amount
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                Status
                            </th>
                            <th scope="col" className="relative px-6 py-3">
                                <span className="sr-only">Actions</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {tasks.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                                    No tasks logged yet.
                                </td>
                            </tr>
                        ) : (
                            tasks.map((task) => (
                                <tr key={task.id}>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-900">{task.description}</div>
                                        <div className="text-xs text-gray-500">{new Date(task.created_at).toLocaleDateString()}</div>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                                        {task.hours}
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                                        {task.rate}
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                                        {((task.hours || 0) * (task.rate || 0)).toFixed(2)}
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-sm">
                                        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${task.status === 'invoiced' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                        <DropdownMenu.Root>
                                            <DropdownMenu.Trigger asChild>
                                                <button className="text-gray-400 hover:text-gray-600">
                                                    <MoreHorizontal className="h-5 w-5" />
                                                </button>
                                            </DropdownMenu.Trigger>
                                            <DropdownMenu.Portal>
                                                <DropdownMenu.Content
                                                    className="min-w-[160px] rounded-md border border-gray-200 bg-white p-1 shadow-md"
                                                    sideOffset={5}
                                                >
                                                    <DropdownMenu.Item
                                                        className="group flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm text-gray-700 outline-none hover:bg-gray-100"
                                                        onSelect={() => handleEdit(task)}
                                                    >
                                                        <Pencil className="mr-2 h-4 w-4" />
                                                        Edit
                                                    </DropdownMenu.Item>
                                                    <DropdownMenu.Item
                                                        className="group flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm text-red-600 outline-none hover:bg-red-50"
                                                        onSelect={() => handleDelete(task.id)}
                                                    >
                                                        <Trash className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenu.Item>
                                                </DropdownMenu.Content>
                                            </DropdownMenu.Portal>
                                        </DropdownMenu.Root>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <TaskForm
                projectId={projectId}
                task={editingTask || undefined}
                open={isFormOpen}
                onOpenChange={(open) => {
                    setIsFormOpen(open)
                    if (!open) setEditingTask(null)
                }}
            />
        </>
    )
}
