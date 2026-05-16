import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setToken, clearToken } from '@/lib/api';
import type { User } from '@/lib/api';

interface AuthState {
  user: User | null;
  token: string | null;
  hydrated: boolean;
  setAuth: (user: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
  updateUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  hydrated: false,

  setAuth: async (user, token) => {
    await setToken(token);
    await AsyncStorage.setItem('auth_user', JSON.stringify(user));
    set({ user, token });
  },

  logout: async () => {
    await clearToken();
    set({ user: null, token: null });
  },

  hydrate: async () => {
    try {
      const [token, userStr] = await Promise.all([
        AsyncStorage.getItem('auth_token'),
        AsyncStorage.getItem('auth_user'),
      ]);
      if (token && userStr) {
        set({ token, user: JSON.parse(userStr) as User });
      }
    } catch {}
    set({ hydrated: true });
  },

  updateUser: (user) => {
    AsyncStorage.setItem('auth_user', JSON.stringify(user));
    set({ user });
  },
}));
