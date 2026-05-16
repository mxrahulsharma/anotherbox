'use client'
import { create } from 'zustand'
import { setToken, clearToken } from './api'

interface AdminUser {
  id: string
  name: string
  email: string
}

interface AuthState {
  user: AdminUser | null
  token: string | null
  setAuth: (user: AdminUser, token: string) => void
  logout: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  setAuth: (user, token) => {
    setToken(token)
    if (typeof window !== 'undefined') {
      localStorage.setItem('admin_user', JSON.stringify(user))
    }
    set({ user, token })
  },
  logout: () => {
    clearToken()
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_user')
    }
    set({ user: null, token: null })
  },
  hydrate: () => {
    if (typeof window === 'undefined') return
    const token = localStorage.getItem('admin_token')
    const userStr = localStorage.getItem('admin_user')
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr) as AdminUser
        set({ user, token })
      } catch {}
    }
  },
}))
