import { getProject } from '@/actions/projects'
import { getTasks } from '@/actions/tasks'
import TaskList from '@/components/TaskList'
import ProjectDetailsHeader from '@/components/ProjectDetailsHeader'
import { notFound } from 'next/navigation'

export default async function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const projectResult = await getProject(id)

    if (!projectResult.success || !projectResult.data) {
        console.error('Failed to fetch project:', projectResult.success ? 'not found' : projectResult.error)
        notFound()
    }

    const tasksResult = await getTasks(id)

    if (!tasksResult.success) {
        console.error('Failed to fetch tasks:', tasksResult.error)
        return (
            <div className="space-y-8">
                <ProjectDetailsHeader project={projectResult.data} />
                <div className="text-center py-12">
                    <p className="text-red-500">Failed to load tasks. Please try again.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <ProjectDetailsHeader project={projectResult.data} />

            <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Tasks & Hours</h2>
                <TaskList tasks={tasksResult.data} projectId={projectResult.data.id} />
            </div>
        </div>
    )
}
