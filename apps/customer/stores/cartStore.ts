import { create } from 'zustand';
import type { Product } from '@/lib/api';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  storeId: string | null;
  addItem: (product: Product, storeId: string) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clear: () => void;
  total: () => number;
  count: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  storeId: null,

  addItem: (product, storeId) => {
    set((state) => {
      // If different store, clear and start fresh
      if (state.storeId && state.storeId !== storeId) {
        return { items: [{ product, quantity: 1 }], storeId };
      }
      const existing = state.items.find((i) => i.product.id === product.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
          storeId,
        };
      }
      return { items: [...state.items, { product, quantity: 1 }], storeId };
    });
  },

  removeItem: (productId) => {
    set((state) => {
      const items = state.items.filter((i) => i.product.id !== productId);
      return { items, storeId: items.length === 0 ? null : state.storeId };
    });
  },

  updateQty: (productId, qty) => {
    if (qty <= 0) {
      get().removeItem(productId);
      return;
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.product.id === productId ? { ...i, quantity: qty } : i
      ),
    }));
  },

  clear: () => set({ items: [], storeId: null }),

  total: () => get().items.reduce((sum, i) => sum + i.product.pricePaise * i.quantity, 0),

  count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));
