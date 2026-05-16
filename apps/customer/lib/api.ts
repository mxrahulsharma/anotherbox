import AsyncStorage from '@react-native-async-storage/async-storage';

declare const process: { env: Record<string, string | undefined> };
const BASE = (typeof process !== 'undefined' ? process.env.EXPO_PUBLIC_API_URL : undefined) || 'http://localhost:4000/v1';

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem('auth_token');
}

export async function setToken(token: string) {
  await AsyncStorage.setItem('auth_token', token);
}

export async function clearToken() {
  await AsyncStorage.removeItem('auth_token');
  await AsyncStorage.removeItem('auth_user');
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

const get = <T>(path: string) => request<T>(path);
const post = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(body) });
const put = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
const del = <T>(path: string) => request<T>(path, { method: 'DELETE' });

// Auth
export const authApi = {
  sendOtp: (phone: string) => post<{ message: string }>('/auth/otp/send', { phone }),
  verifyOtp: (phone: string, otp: string) =>
    post<{ token: string; user: User }>('/auth/otp/verify', { phone, otp }),
};

// Customer
export const productsApi = {
  list: (params?: string) => get<{ products: Product[]; total: number }>(`/products${params ? `?${params}` : ''}`),
  detail: (id: string) => get<Product>(`/products/${id}`),
  categories: () => get<Category[]>('/products/categories/all'),
};

export const storesApi = {
  nearest: (lat: number, lng: number) =>
    get<Store>(`/stores/nearest?lat=${lat}&lng=${lng}`),
};

export const ordersApi = {
  place: (body: PlaceOrderBody) => post<{ orderId: string; razorpayOrderId: string; amount: number }>('/orders', body),
  list: () => get<Order[]>('/orders'),
  detail: (id: string) => get<Order>(`/orders/${id}`),
  rate: (id: string, rating: number, comment: string) =>
    post(`/orders/${id}/rate`, { rating, comment }),
  verifyPayment: (id: string, data: RazorpayVerifyBody) =>
    post(`/orders/${id}/verify-payment`, data),
  validateCoupon: (code: string, orderTotal: number) =>
    get<{ discount: number; finalAmount: number }>(`/coupons/validate?code=${code}&orderTotal=${orderTotal}`),
};

export const userApi = {
  me: () => get<User>('/users/me'),
  update: (body: Partial<User>) => put<User>('/users/me', body),
  addAddress: (body: Partial<Address>) => post<Address>('/users/me/addresses', body),
  updateAddress: (id: string, body: Partial<Address>) => put<Address>(`/users/me/addresses/${id}`, body),
  deleteAddress: (id: string) => del(`/users/me/addresses/${id}`),
};

// Types
export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  addresses?: Address[];
  loyaltyPoints?: number;
}

export interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  slug: string;
}

export interface Product {
  id: string;
  name: string;
  pricePaise: number;
  originalPricePaise?: number;
  imageUrl: string;
  weightGrams: number;
  description?: string;
  category: Category;
  inStock: boolean;
  rating?: number;
}

export interface Store {
  id: string;
  name: string;
  lat: number;
  lng: number;
  distanceKm?: number;
  etaMinutes?: number;
}

export type OrderStatus =
  | 'PENDING' | 'CONFIRMED' | 'PICKING'
  | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

export interface OrderItem {
  id: string;
  product: Product;
  quantity: number;
  pricePaise: number;
}

export interface Order {
  id: string;
  status: OrderStatus;
  totalPaise: number;
  discountPaise: number;
  deliveryFeePaise: number;
  createdAt: string;
  items: OrderItem[];
  store: Store;
  address: Address;
  rider?: { name: string; phone: string; lat?: number; lng?: number };
  etaMinutes?: number;
  rating?: number;
}

export interface PlaceOrderBody {
  addressId: string;
  storeId: string;
  items: { productId: string; quantity: number }[];
  couponCode?: string;
  paymentMethod: 'ONLINE' | 'COD';
}

export interface RazorpayVerifyBody {
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature: string;
}
