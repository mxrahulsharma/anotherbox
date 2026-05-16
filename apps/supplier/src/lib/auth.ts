'use client'
import { create } from 'zustand'
import { setToken, clearToken } from './api'
import type { Supplier } from './api'

interface AuthState {
  supplier: Supplier | null
  token: string | null
  setAuth: (s: Supplier, t: string) => void
  logout: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  supplier: null,
  token: null,
  setAuth: (supplier, token) => {
    setToken(token)
    if (typeof window !== 'undefined') localStorage.setItem('supplier_user', JSON.stringify(supplier))
    set({ supplier, token })
  },
  logout: () => {
    clearToken()
    set({ supplier: null, token: null })
  },
  hydrate: () => {
    if (typeof window === 'undefined') return
    const token = localStorage.getItem('supplier_token')
    const str   = localStorage.getItem('supplier_user')
    if (token && str) {
      try { set({ token, supplier: JSON.parse(str) as Supplier }) } catch {}
    }
  },
}))
