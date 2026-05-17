import AsyncStorage from '@react-native-async-storage/async-storage';

declare const process: { env: Record<string, string | undefined> };
const BASE =
  (typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_API_URL : undefined) ||
  'http://localhost:4000/v1';

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem('rider_token');
}
export async function setToken(t: string) {
  await AsyncStorage.setItem('rider_token', t);
}
export async function clearToken() {
  await AsyncStorage.multiRemove(['rider_token', 'rider_user']);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json.data as T;
}

const get  = <T>(path: string) => request<T>(path);
const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined });
const put = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined });
const patch = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined });

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (phone: string, pin: string) =>
    post<{ token: string; rider: RiderProfile }>('/auth/rider/login', { phone, pin }),
};

// ─── Rider ───────────────────────────────────────────────────────────────────
export const riderApi = {
  profile: () => get<RiderProfile>('/rider/me'),
  updateStatus: (status: RiderStatus) => put('/rider/me/status', { status }),
  pingLocation: (lat: number, lng: number) => put('/rider/me/location', { lat, lng }),

  activeOrder: () => get<Order | null>('/rider/orders/current'),
  orderHistory: (page = 1) => get<{ orders: Order[]; total: number }>(`/rider/orders/history?page=${page}`),

  acceptOrder: (orderId: string) => put(`/rider/orders/${orderId}/accept`),
  markPicked: (orderId: string) => put(`/rider/orders/${orderId}/picked`),
  markDelivered: (orderId: string, otp: string) =>
    put(`/rider/orders/${orderId}/delivered`, { otp }),

  earnings: () => get<EarningsSummary>('/rider/earnings'),
  requestPayout: () => post('/rider/earnings/payout'),
};

// ─── Types ───────────────────────────────────────────────────────────────────
export type RiderStatus = 'ONLINE' | 'OFFLINE' | 'ON_DELIVERY';

export interface RiderProfile {
  id: string;
  name: string;
  phone: string;
  vehicleType: string;
  status: RiderStatus;
  rating: number;
  ordersCompleted: number;
  totalEarningsPaise: number;
  pendingPayoutPaise: number;
  store: { id: string; name: string; lat: number; lng: number };
}

export type OrderStatus =
  | 'CONFIRMED' | 'PICKING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

export interface OrderItem {
  id: string;
  product: { name: string; weightGrams: number };
  quantity: number;
  pricePaise: number;
}

export interface Order {
  id: string;
  status: OrderStatus;
  totalPaise: number;
  etaMinutes: number;
  earningPaise: number;
  distanceKm: number;
  createdAt: string;
  items: OrderItem[];
  user: { name: string; phone: string };
  store: { name: string; lat: number; lng: number; address: string };
  address: { line1: string; line2?: string; city: string; lat: number; lng: number };
}

export interface DayEarning {
  date: string;
  earningPaise: number;
  orders: number;
}

export interface EarningsSummary {
  todayPaise: number;
  weekPaise: number;
  monthPaise: number;
  pendingPayoutPaise: number;
  totalOrders: number;
  dailyBreakdown: DayEarning[];
  avgPerOrderPaise: number;
}
