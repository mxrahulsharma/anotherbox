import type { Request, Response, NextFunction } from 'express'
import { config } from '../config'

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode = 500,
    public code?: string
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(err.code ? { code: err.code } : {}),
    })
    return
  }

  // Prisma known errors
  if (err.constructor?.name === 'PrismaClientKnownRequestError') {
    const prismaErr = err as { code?: string; meta?: { target?: string[] } }
    if (prismaErr.code === 'P2002') {
      res.status(409).json({ success: false, error: 'Duplicate entry', code: 'DUPLICATE' })
      return
    }
    if (prismaErr.code === 'P2025') {
      res.status(404).json({ success: false, error: 'Record not found', code: 'NOT_FOUND' })
      return
    }
  }

  // Zod validation errors
  if (err.constructor?.name === 'ZodError') {
    const zodErr = err as { errors?: Array<{ path: string[]; message: string }> }
    res.status(422).json({
      success: false,
      error: 'Validation failed',
      details: zodErr.errors,
    })
    return
  }

  // Never expose internals in production
  console.error('[API Error]', err)
  res.status(500).json({
    success: false,
    error: config.isDev ? err.message : 'An internal error occurred',
  })
}
