import { z } from 'zod'

/**
 * Project validation schemas
 */

export const createProjectSchema = z.object({
    client_id: z.string().uuid('Invalid client ID'),
    name: z.string().min(1, 'Project name is required').max(255, 'Name is too long'),
    description: z.string().max(1000, 'Description is too long').optional(),
    hourly_rate: z.number().positive('Hourly rate must be positive').optional(),
    status: z.enum(['active', 'completed', 'archived']).default('active'),
})

export const updateProjectSchema = createProjectSchema.partial().extend({
    id: z.string().uuid('Invalid project ID'),
})

export type CreateProjectSchema = z.infer<typeof createProjectSchema>
export type UpdateProjectSchema = z.infer<typeof updateProjectSchema>

/**
 * Task validation schemas
 */

export const createTaskSchema = z.object({
    project_id: z.string().uuid('Invalid project ID'),
    description: z.string().min(1, 'Task description is required').max(500, 'Description is too long'),
    hours: z.number().positive('Hours must be positive'),
    rate: z.number().positive('Rate must be positive').optional(),
    status: z.enum(['pending', 'invoiced']).default('pending'),
})

export const updateTaskSchema = createTaskSchema.partial().extend({
    id: z.string().uuid('Invalid task ID'),
})

export type CreateTaskSchema = z.infer<typeof createTaskSchema>
export type UpdateTaskSchema = z.infer<typeof updateTaskSchema>
