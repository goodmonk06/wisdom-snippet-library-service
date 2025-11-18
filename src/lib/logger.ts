import pino from 'pino'

const isDevelopment = process.env.NODE_ENV === 'development'

export const logger = pino({
  level: process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info'),
  transport: isDevelopment
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  base: {
    service: 'wisdom-snippet-library',
  },
})

// Create child loggers for different contexts
export const createLogger = (context: string, additionalFields?: Record<string, any>) => {
  return logger.child({ context, ...additionalFields })
}

// Convenience methods for common log patterns
export const logApiRequest = (method: string, path: string, params?: any) => {
  logger.info({ method, path, params }, 'API request')
}

export const logApiResponse = (
  method: string,
  path: string,
  status: number,
  duration?: number
) => {
  logger.info({ method, path, status, duration }, 'API response')
}

export const logError = (error: Error, context?: string) => {
  logger.error({ err: error, context }, error.message)
}
