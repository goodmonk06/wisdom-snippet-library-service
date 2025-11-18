import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'
import { logger } from './logger'

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public details?: any
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(400, message, 'VALIDATION_ERROR', details)
    this.name = 'ValidationError'
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(404, `${resource} not found${id ? `: ${id}` : ''}`, 'NOT_FOUND')
    this.name = 'NotFoundError'
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: any) {
    super(409, message, 'CONFLICT', details)
    this.name = 'ConflictError'
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(401, message, 'UNAUTHORIZED')
    this.name = 'UnauthorizedError'
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(403, message, 'FORBIDDEN')
    this.name = 'ForbiddenError'
  }
}

export interface ErrorResponse {
  error: string
  code?: string
  details?: any
  timestamp: string
  path?: string
}

/**
 * Centralized error handler for API routes
 */
export function handleApiError(error: unknown, path?: string): NextResponse<ErrorResponse> {
  const timestamp = new Date().toISOString()

  // Zod validation error
  if (error instanceof ZodError) {
    logger.warn({ error: error.errors, path }, 'Validation error')
    return NextResponse.json(
      {
        error: 'Validation error',
        code: 'VALIDATION_ERROR',
        details: error.errors.map((e) => ({
          path: e.path.join('.'),
          message: e.message,
        })),
        timestamp,
        path,
      },
      { status: 400 }
    )
  }

  // Custom AppError
  if (error instanceof AppError) {
    logger.warn({ error: error.message, code: error.code, path }, 'Application error')
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        details: error.details,
        timestamp,
        path,
      },
      { status: error.statusCode }
    )
  }

  // Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    logger.error({ error: error.message, code: error.code, path }, 'Database error')

    // Record not found
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          error: 'Resource not found',
          code: 'NOT_FOUND',
          timestamp,
          path,
        },
        { status: 404 }
      )
    }

    // Unique constraint violation
    if (error.code === 'P2002') {
      const target = (error.meta?.target as string[]) || []
      return NextResponse.json(
        {
          error: 'Resource already exists',
          code: 'CONFLICT',
          details: { fields: target },
          timestamp,
          path,
        },
        { status: 409 }
      )
    }

    // Foreign key constraint violation
    if (error.code === 'P2003') {
      return NextResponse.json(
        {
          error: 'Referenced resource does not exist',
          code: 'INVALID_REFERENCE',
          timestamp,
          path,
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        error: 'Database error',
        code: 'DATABASE_ERROR',
        details: error.code,
        timestamp,
        path,
      },
      { status: 500 }
    )
  }

  // Generic error
  const message = error instanceof Error ? error.message : 'Internal server error'
  logger.error({ error: message, path }, 'Unhandled error')

  return NextResponse.json(
    {
      error: 'Internal server error',
      code: 'INTERNAL_ERROR',
      timestamp,
      path,
    },
    { status: 500 }
  )
}

/**
 * Async error wrapper for API route handlers
 */
export function withErrorHandler<T extends any[], R>(
  handler: (...args: T) => Promise<R>,
  path?: string
): (...args: T) => Promise<R | NextResponse<ErrorResponse>> {
  return async (...args: T) => {
    try {
      return await handler(...args)
    } catch (error) {
      return handleApiError(error, path)
    }
  }
}
