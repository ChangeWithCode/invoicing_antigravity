import { getProjects } from '@/actions/projects'
import { getClients } from '@/actions/clients'
import ProjectList from '@/components/ProjectList'
import ProjectPageHeader from '@/components/ProjectPageHeader'

export default async function ProjectsPage() {
    const [projectsResult, clientsResult] = await Promise.all([
        getProjects(),
        getClients(),
    ])

    if (!projectsResult.success || !clientsResult.success) {
        console.error('Failed to fetch data:', {
            projects: projectsResult.success ? 'ok' : projectsResult.error,
            clients: clientsResult.success ? 'ok' : clientsResult.error,
        })
        return (
            <div className="space-y-6">
                <ProjectPageHeader clients={[]} />
                <div className="text-center py-12">
                    <p className="text-red-500">Failed to load projects. Please try again.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <ProjectPageHeader clients={clientsResult.data} />
            <ProjectList projects={projectsResult.data} clients={clientsResult.data} />
        </div>
    )
}
