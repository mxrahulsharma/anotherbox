const BASE = process.env.NEXT_PUBLIC_API_URL || 'https://anotherbox-production.up.railway.app/v1'

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('admin_token')
}

export function setToken(token: string) {
  localStorage.setItem('admin_token', token)
}

export function clearToken() {
  localStorage.removeItem('admin_token')
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...init, headers })
  const json = await res.json()

  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`)
  return json.data as T
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}

// Admin endpoints
export const adminApi = {
  login: (email: string, password: string) =>
    request<{ token: string; admin: { id: string; name: string; email: string } }>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  dashboard: () => api.get<DashboardKpi>('/admin/dashboard'),
  orders: (params?: string) => api.get<OrdersResponse>(`/admin/orders${params ? `?${params}` : ''}`),
  orderDetail: (id: string) => api.get<Order>(`/admin/orders/${id}`),
  updateOrderStatus: (id: string, status: string) =>
    api.patch(`/admin/orders/${id}/status`, { status }),
  assignRider: (orderId: string, riderId: string) =>
    api.post(`/admin/orders/${orderId}/assign`, { riderId }),

  inventory: (storeId?: string) =>
    api.get<InventoryItem[]>(`/admin/inventory${storeId ? `?storeId=${storeId}` : ''}`),
  updateInventory: (productId: string, storeId: string, quantity: number) =>
    api.put(`/admin/inventory`, { productId, storeId, quantity }),

  products: (params?: string) => api.get<Product[]>(`/admin/products${params ? `?${params}` : ''}`),
  createProduct: (data: Partial<Product>) => api.post<Product>('/admin/products', data),
  updateProduct: (id: string, data: Partial<Product>) => api.put<Product>(`/admin/products/${id}`, data),

  riders: () => api.get<Rider[]>('/admin/riders'),
  createRider: (data: Partial<Rider>) => api.post<Rider>('/admin/riders', data),
  riderDetail: (id: string) => api.get<Rider>(`/admin/riders/${id}`),

  revenue: (params?: string) => api.get<RevenueData>(`/admin/revenue${params ? `?${params}` : ''}`),

  customers: (params?: string) => api.get<CustomersResponse>(`/admin/customers${params ? `?${params}` : ''}`),
  customerDetail: (id: string) => api.get<Customer>(`/admin/customers/${id}`),

  coupons: () => api.get<Coupon[]>('/admin/coupons'),
  createCoupon: (data: Partial<Coupon>) => api.post<Coupon>('/admin/coupons', data),
  toggleCoupon: (id: string, active: boolean) => api.patch(`/admin/coupons/${id}`, { active }),

  alerts: () => api.get<AlertsData>('/admin/alerts'),
}

// Types
export interface DashboardKpi {
  ordersToday: number
  ordersDelta: number
  revenueToday: number
  revenueDelta: number
  avgDeliveryMinutes: number
  avgDelta: number
  activeRiders: number
  totalRiders: number
  weeklyRevenue: { day: string; revenue: number; store1: number; store2: number }[]
  liveOrders: Order[]
  lowStockAlerts: { product: string; store: string; qty: number }[]
  topProducts: { name: string; orders: number }[]
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PICKING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'

export interface Order {
  id: string
  status: OrderStatus
  totalPaise: number
  createdAt: string
  user: { name: string; phone: string }
  store: { name: string }
  rider?: { name: string; phone: string }
  items: { product: { name: string }; quantity: number; pricePaise: number }[]
  address: { line1: string; city: string }
  etaMinutes?: number
}

export interface OrdersResponse {
  orders: Order[]
  total: number
  page: number
  pages: number
}

export interface InventoryItem {
  id: string
  quantity: number
  product: { id: string; name: string; category: { name: string }; pricePaise: number; imageUrl: string }
  store: { id: string; name: string }
  lowStockThreshold: number
}

export interface Product {
  id: string
  name: string
  pricePaise: number
  categoryId: string
  category: { name: string }
  imageUrl: string
  weightGrams: number
  active: boolean
}

export interface Rider {
  id: string
  name: string
  phone: string
  status: 'ONLINE' | 'OFFLINE' | 'ON_DELIVERY'
  vehicleType: string
  totalEarningsPaise: number
  ordersCompleted: number
  rating: number
  store: { name: string }
}

export interface RevenueData {
  daily: { date: string; total: number; store1: number; store2: number }[]
  byCategory: { name: string; value: number }[]
  topProducts: { name: string; revenue: number; orders: number }[]
  totalRevenue: number
  totalOrders: number
}

export interface Customer {
  id: string
  name: string
  phone: string
  createdAt: string
  orderCount: number
  totalSpentPaise: number
  orders?: Order[]
}

export interface CustomersResponse {
  customers: Customer[]
  total: number
}

export interface Coupon {
  id: string
  code: string
  type: 'PERCENT' | 'FLAT'
  value: number
  minOrderPaise: number
  maxDiscountPaise: number | null
  active: boolean
  usageCount: number
  usageLimit: number | null
  expiresAt: string | null
}

export interface AlertsData {
  lowStock: { productName: string; storeName: string; quantity: number; threshold: number }[]
  outOfStock: { productName: string; storeName: string }[]
  stuckOrders: Order[]
  offlineRiders: Rider[]
}
