import { getProject } from '@/actions/projects'
import { getTasks } from '@/actions/tasks'
import TaskList from '@/components/TaskList'
import ProjectDetailsHeader from '@/components/ProjectDetailsHeader'
import { notFound } from 'next/navigation'

export default async function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const project = await getProject(id)

    if (!project) {
        notFound()
    }

    const tasks = await getTasks(id)

    return (
        <div className="space-y-8">
            <ProjectDetailsHeader project={project} />

            <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Tasks & Hours</h2>
                <TaskList tasks={tasks} projectId={project.id} />
            </div>
        </div>
    )
}
