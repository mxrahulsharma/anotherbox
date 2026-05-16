import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setToken, clearToken } from '@/lib/api';
import type { RiderProfile } from '@/lib/api';

interface AuthState {
  rider: RiderProfile | null;
  token: string | null;
  hydrated: boolean;
  setAuth: (rider: RiderProfile, token: string) => Promise<void>;
  updateRider: (rider: RiderProfile) => void;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  rider: null,
  token: null,
  hydrated: false,

  setAuth: async (rider, token) => {
    await setToken(token);
    await AsyncStorage.setItem('rider_user', JSON.stringify(rider));
    set({ rider, token });
  },

  updateRider: (rider) => {
    AsyncStorage.setItem('rider_user', JSON.stringify(rider));
    set({ rider });
  },

  logout: async () => {
    await clearToken();
    set({ rider: null, token: null });
  },

  hydrate: async () => {
    try {
      const [token, str] = await Promise.all([
        AsyncStorage.getItem('rider_token'),
        AsyncStorage.getItem('rider_user'),
      ]);
      if (token && str) set({ token, rider: JSON.parse(str) as RiderProfile });
    } catch {}
    set({ hydrated: true });
  },
}));
