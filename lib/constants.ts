/**
 * Application-wide constants
 */

// Invoice statuses
export const INVOICE_STATUS = {
    DRAFT: 'draft',
    SENT: 'sent',
    PAID: 'paid',
} as const

export type InvoiceStatus = (typeof INVOICE_STATUS)[keyof typeof INVOICE_STATUS]

// Project statuses
export const PROJECT_STATUS = {
    ACTIVE: 'active',
    COMPLETED: 'completed',
    ARCHIVED: 'archived',
} as const

export type ProjectStatus = (typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS]

// Task statuses
export const TASK_STATUS = {
    PENDING: 'pending',
    INVOICED: 'invoiced',
} as const

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS]

// Supported currencies
export const CURRENCIES = {
    USD: 'USD',
    EUR: 'EUR',
    GBP: 'GBP',
    CAD: 'CAD',
    AUD: 'AUD',
} as const

export type Currency = (typeof CURRENCIES)[keyof typeof CURRENCIES]

// Cache TTL (in milliseconds)
export const CACHE_TTL = {
    SHORT: 1000 * 60 * 5, // 5 minutes
    MEDIUM: 1000 * 60 * 15, // 15 minutes
    LONG: 1000 * 60 * 60, // 1 hour
} as const

// Pagination
export const PAGINATION = {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100,
} as const

// Error messages
export const ERROR_MESSAGES = {
    UNAUTHORIZED: 'You must be logged in to perform this action',
    FORBIDDEN: 'You do not have permission to perform this action',
    NOT_FOUND: 'The requested resource was not found',
    VALIDATION_ERROR: 'Invalid input data',
    SERVER_ERROR: 'An unexpected error occurred. Please try again later.',
    NETWORK_ERROR: 'Network error. Please check your connection.',
} as const

// Success messages
export const SUCCESS_MESSAGES = {
    CLIENT_CREATED: 'Client created successfully',
    CLIENT_UPDATED: 'Client updated successfully',
    CLIENT_DELETED: 'Client deleted successfully',
    PROJECT_CREATED: 'Project created successfully',
    PROJECT_UPDATED: 'Project updated successfully',
    PROJECT_DELETED: 'Project deleted successfully',
    INVOICE_CREATED: 'Invoice created successfully',
    INVOICE_UPDATED: 'Invoice updated successfully',
    INVOICE_DELETED: 'Invoice deleted successfully',
    TASK_CREATED: 'Task created successfully',
    TASK_UPDATED: 'Task updated successfully',
    TASK_DELETED: 'Task deleted successfully',
} as const
