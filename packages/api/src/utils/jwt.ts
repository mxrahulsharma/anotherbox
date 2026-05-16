import jwt from 'jsonwebtoken'
import { config } from '../config'
import type { JwtPayload, UserRole } from '../types'

export function signToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn } as jwt.SignOptions)
}

export function makeCustomerToken(userId: string, phone: string): string {
  return signToken({ sub: userId, role: 'CUSTOMER' as UserRole, phone })
}

export function makeRiderToken(riderId: string, phone: string): string {
  return signToken({ sub: riderId, role: 'RIDER' as UserRole, phone })
}

export function makeAdminToken(adminId: string, email: string): string {
  return signToken({ sub: adminId, role: 'ADMIN' as UserRole, email })
}

export function makeSupplierToken(supplierId: string, email: string): string {
  return signToken({ sub: supplierId, role: 'SUPPLIER' as UserRole, email })
}
