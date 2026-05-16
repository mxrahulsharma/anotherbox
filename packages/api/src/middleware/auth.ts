import type { Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config'
import type { AuthRequest, JwtPayload } from '../types'
import { fail } from '../types'

export function authenticate(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json(fail('No token provided'))
    return
  }
  const token = header.slice(7)
  try {
    const payload = jwt.verify(token, config.jwt.secret) as JwtPayload
    req.user = payload
    next()
  } catch {
    res.status(401).json(fail('Invalid or expired token'))
  }
}

// Optional auth — attaches user if token present, doesn't block if missing
export function optionalAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(header.slice(7), config.jwt.secret) as JwtPayload
    } catch {
      // ignore — request proceeds without user context
    }
  }
  next()
}
