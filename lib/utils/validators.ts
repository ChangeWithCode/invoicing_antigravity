/**
 * Common validation helpers
 */

/**
 * Check if string is a valid UUID
 */
export function isValidUUID(value: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    return uuidRegex.test(value)
}

/**
 * Check if string is a valid email
 */
export function isValidEmail(value: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(value)
}

/**
 * Check if string is a valid date (YYYY-MM-DD)
 */
export function isValidDate(value: string): boolean {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(value)) return false

    const date = new Date(value)
    return !isNaN(date.getTime())
}

/**
 * Check if value is a positive number
 */
export function isPositiveNumber(value: unknown): value is number {
    return typeof value === 'number' && value > 0 && !isNaN(value)
}

/**
 * Check if value is a non-negative number
 */
export function isNonNegativeNumber(value: unknown): value is number {
    return typeof value === 'number' && value >= 0 && !isNaN(value)
}

/**
 * Sanitize string input (remove dangerous characters)
 */
export function sanitizeString(value: string): string {
    return value.trim().replace(/[<>]/g, '')
}
