import { getProjects } from '@/actions/projects'
import { getClients } from '@/actions/clients'
import ProjectList from '@/components/ProjectList'
import ProjectPageHeader from '@/components/ProjectPageHeader'

export default async function ProjectsPage() {
    const [projects, clients] = await Promise.all([
        getProjects(),
        getClients(),
    ])

    return (
        <div className="space-y-6">
            <ProjectPageHeader clients={clients} />
            <ProjectList projects={projects} clients={clients} />
        </div>
    )
}
