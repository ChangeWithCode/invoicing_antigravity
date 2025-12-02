export interface Project {
    id: string
    client_id: string
    name: string
    description: string | null
    hourly_rate: number | null
    status: 'active' | 'completed' | 'archived'
    created_at: string
    client?: {
        name: string
    }
}

export interface Task {
    id: string
    project_id: string
    description: string
    hours: number
    rate: number | null
    status: 'pending' | 'invoiced'
    created_at: string
    project?: {
        name: string
        client?: {
            name: string
        }
    }
}

export interface CreateProjectInput {
    client_id: string
    name: string
    description?: string
    hourly_rate?: number
    status?: 'active' | 'completed' | 'archived'
}

export interface UpdateProjectInput extends Partial<CreateProjectInput> {
    id: string
}

export interface CreateTaskInput {
    project_id: string
    description: string
    hours: number
    rate?: number
    status?: 'pending' | 'invoiced'
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {
    id: string
}
