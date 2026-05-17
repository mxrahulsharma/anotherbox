const BASE = process.env.NEXT_PUBLIC_API_URL || 'https://anotherbox-production.up.railway.app/v1'

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('supplier_token')
}

export function setToken(t: string) { localStorage.setItem('supplier_token', t) }
export function clearToken() {
  localStorage.removeItem('supplier_token')
  localStorage.removeItem('supplier_user')
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> || {}),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`${BASE}${path}`, { ...init, headers })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`)
  return json.data as T
}

const get  = <T>(p: string)              => request<T>(p)
const post = <T>(p: string, b: unknown)  => request<T>(p, { method: 'POST',  body: JSON.stringify(b) })
const put  = <T>(p: string, b: unknown)  => request<T>(p, { method: 'PUT',   body: JSON.stringify(b) })
const patch = <T>(p: string, b: unknown) => request<T>(p, { method: 'PATCH', body: JSON.stringify(b) })

export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; supplier: Supplier }>('/auth/supplier/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    }),
}

export const supplierApi = {
  profile:     ()                   => get<Supplier>('/supplier/profile'),
  updateProfile: (b: Partial<Supplier>) => put<Supplier>('/supplier/profile', b),

  orders:      (params?: string)    => get<POResponse>(`/supplier/orders${params ? `?${params}` : ''}`),
  orderDetail: (id: string)         => get<PurchaseOrder>(`/supplier/orders/${id}`),
  fulfillOrder:(id: string)         => post<PurchaseOrder>(`/supplier/orders/${id}/fulfill`, {}),

  payments:    ()                   => get<PaymentsResponse>('/supplier/payments'),

  catalogue:   (params?: string)    => get<CatalogueResponse>(`/supplier/catalogue${params ? `?${params}` : ''}`),

  metrics:     ()                   => get<SupplierMetrics>('/supplier/metrics'),
  schedule:    ()                   => get<ScheduleEntry[]>('/supplier/schedule'),
}

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Supplier {
  id: string
  name: string
  email: string
  phone: string
  gstNumber?: string
  address?: string
  rating: number
  activeSince: string
}

export type POStatus = 'PENDING' | 'CONFIRMED' | 'DISPATCHED' | 'FULFILLED' | 'CANCELLED'

export interface POItem {
  id: string
  product: { id: string; name: string; category: { name: string } }
  quantityOrdered: number
  quantityDelivered: number
  unitPricePaise: number
}

export interface PurchaseOrder {
  id: string
  status: POStatus
  totalPaise: number
  createdAt: string
  expectedBy: string
  fulfilledAt?: string
  store: { name: string }
  items: POItem[]
  notes?: string
}

export interface POResponse {
  orders: PurchaseOrder[]
  total: number
  pending: number
  fulfilled: number
}

export interface SupplierPayment {
  id: string
  amountPaise: number
  status: 'PAID' | 'PENDING' | 'OVERDUE'
  dueDate: string
  paidAt?: string
  reference?: string
  purchaseOrder: { id: string; createdAt: string }
}

export interface PaymentsResponse {
  payments: SupplierPayment[]
  totalPaidPaise: number
  totalPendingPaise: number
  totalOverduePaise: number
}

export interface CatalogueProduct {
  id: string
  name: string
  category: { name: string }
  pricePaise: number
  weightGrams: number
  weeklyDemand: number
  monthlyDemand: number
  currentStock: number
  trend: 'up' | 'down' | 'stable'
}

export interface CatalogueResponse {
  products: CatalogueProduct[]
  total: number
}

export interface SupplierMetrics {
  totalOrdersThisMonth: number
  fulfilmentRate: number
  avgLeadDays: number
  totalRevenuePaise: number
  onTimeDeliveryRate: number
  pendingOrders: number
  recentActivity: { date: string; orders: number; revenuePaise: number }[]
}

export interface ScheduleEntry {
  id: string
  date: string
  store: { name: string }
  items: { productName: string; quantity: number }[]
  status: 'UPCOMING' | 'TODAY' | 'COMPLETED'
}
