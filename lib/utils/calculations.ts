/**
 * Business calculation utilities
 */

/**
 * Calculate invoice item amount
 */
export function calculateItemAmount(quantity: number, unitPrice: number): number {
    return Math.round(quantity * unitPrice * 100) / 100
}

/**
 * Calculate invoice total from items
 */
export function calculateInvoiceTotal(items: Array<{ quantity: number; unit_price: number }>): number {
    const total = items.reduce((sum, item) => {
        return sum + calculateItemAmount(item.quantity, item.unit_price)
    }, 0)
    return Math.round(total * 100) / 100
}

/**
 * Calculate task amount
 */
export function calculateTaskAmount(hours: number, rate: number): number {
    return Math.round(hours * rate * 100) / 100
}

/**
 * Calculate percentage
 */
export function calculatePercentage(value: number, total: number): number {
    if (total === 0) return 0
    return Math.round((value / total) * 100 * 100) / 100
}

/**
 * Calculate percentage change
 */
export function calculatePercentageChange(oldValue: number, newValue: number): number {
    if (oldValue === 0) return newValue > 0 ? 100 : 0
    return Math.round(((newValue - oldValue) / oldValue) * 100 * 100) / 100
}
