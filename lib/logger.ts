/**
 * Structured logging utility
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogContext {
    [key: string]: unknown
}

class Logger {
    private isDevelopment = process.env.NODE_ENV === 'development'

    private log(level: LogLevel, message: string, context?: LogContext) {
        const timestamp = new Date().toISOString()
        const logEntry = {
            timestamp,
            level,
            message,
            ...context,
        }

        // In development, use console with colors
        if (this.isDevelopment) {
            const colors = {
                debug: '\x1b[36m', // Cyan
                info: '\x1b[32m', // Green
                warn: '\x1b[33m', // Yellow
                error: '\x1b[31m', // Red
            }
            const reset = '\x1b[0m'
            console.log(
                `${colors[level]}[${level.toUpperCase()}]${reset} ${message}`,
                context ? context : ''
            )
        } else {
            // In production, use structured JSON logging
            console.log(JSON.stringify(logEntry))
        }
    }

    debug(message: string, context?: LogContext) {
        this.log('debug', message, context)
    }

    info(message: string, context?: LogContext) {
        this.log('info', message, context)
    }

    warn(message: string, context?: LogContext) {
        this.log('warn', message, context)
    }

    error(message: string, error?: Error | unknown, context?: LogContext) {
        const errorContext = {
            ...context,
            error: error instanceof Error ? {
                name: error.name,
                message: error.message,
                stack: error.stack,
            } : error,
        }
        this.log('error', message, errorContext)
    }
}

export const logger = new Logger()
