import type { Response, NextFunction } from 'express'
import type { AuthRequest, UserRole } from '../types'
import { fail } from '../types'

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json(fail('Not authenticated'))
      return
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json(fail(`Access denied. Requires role: ${roles.join(' or ')}`))
      return
    }
    next()
  }
}
