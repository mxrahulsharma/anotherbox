'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/lib/auth'

export default function LoginPage() {
  const router  = useRouter()
  const setAuth = useAuthStore(s => s.setAuth)
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState<string | null>(null)
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await authApi.login(email, password)
      setAuth(res.supplier, res.token)
      router.replace('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M4 6h16M4 12h16M4 18h10" stroke="#c8f047" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <h1 className="font-syne font-bold text-2xl text-text">Supplier Portal</h1>
        <p className="text-muted text-sm mt-1">Sign in to manage your orders</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        {error && (
          <div className="bg-danger/10 border border-danger/30 rounded-lg px-3 py-2 text-danger text-sm">{error}</div>
        )}
        <div>
          <label className="text-xs text-muted font-sans block mb-1.5">Email address</label>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)}
            className="input" placeholder="you@supplier.com" required
          />
        </div>
        <div>
          <label className="text-xs text-muted font-sans block mb-1.5">Password</label>
          <input
            type="password" value={password} onChange={e => setPassword(e.target.value)}
            className="input" placeholder="••••••••" required
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="text-center text-muted text-xs mt-4">
        Dev hint: use any supplier email + password
      </p>
    </div>
  )
}
