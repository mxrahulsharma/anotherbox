import type { Request } from 'express'

export type UserRole = 'CUSTOMER' | 'RIDER' | 'ADMIN' | 'SUPPLIER'

export interface JwtPayload {
  sub: string       // user/rider/admin/supplier id
  role: UserRole
  phone?: string
  email?: string
  iat?: number
  exp?: number
}

export interface AuthRequest extends Request {
  user?: JwtPayload
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  meta?: {
    page?: number
    pageSize?: number
    total?: number
    totalPages?: number
  }
}

export function ok<T>(data: T, meta?: ApiResponse['meta']): ApiResponse<T> {
  return { success: true, data, ...(meta ? { meta } : {}) }
}

export function fail(error: string, code?: string): ApiResponse {
  return { success: false, error: code ? `[${code}] ${error}` : error }
}

// Paise → "₹X,XX,XXX" formatted string (Indian numbering)
export function formatRupees(paise: number): string {
  const rupees = paise / 100
  return '₹' + rupees.toLocaleString('en-IN', { maximumFractionDigits: 2 })
}

// Haversine distance between two lat/lng points (km)
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
