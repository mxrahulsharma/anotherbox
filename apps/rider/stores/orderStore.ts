import { create } from 'zustand';
import type { Order } from '@/lib/api';

interface OrderState {
  // Incoming order waiting for accept/skip decision
  incomingOrder: Order | null;
  setIncoming: (o: Order | null) => void;

  // Currently active delivery
  activeOrder: Order | null;
  setActive: (o: Order | null) => void;
  updateActiveStatus: (status: Order['status']) => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  incomingOrder: null,
  setIncoming: (o) => set({ incomingOrder: o }),

  activeOrder: null,
  setActive: (o) => set({ activeOrder: o }),
  updateActiveStatus: (status) => {
    const o = get().activeOrder;
    if (o) set({ activeOrder: { ...o, status } });
  },
}));
