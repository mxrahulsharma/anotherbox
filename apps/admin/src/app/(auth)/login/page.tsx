'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { adminApi } from '@/lib/api'
import { useAuthStore } from '@/lib/auth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const { setAuth, hydrate, user } = useAuthStore()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (user) router.push('/overview')
  }, [user, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.login(email, password)
      setAuth(res.admin, res.token)
      router.push('/overview')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-sm px-4 animate-fade-in">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
          <span className="font-syne font-800 text-bg text-lg">A</span>
        </div>
        <div>
          <p className="font-syne font-700 text-text text-lg leading-none">AnotherBox</p>
          <p className="text-muted text-[12px]">Admin Dashboard</p>
        </div>
      </div>

      <div className="card p-8">
        <h2 className="font-syne font-700 text-text text-2xl mb-1">Welcome back</h2>
        <p className="text-muted text-[13px] mb-6">Sign in to your admin account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[12px] text-muted mb-1.5 block">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@anotherbox.in"
              required
              className="input"
            />
          </div>
          <div>
            <label className="text-[12px] text-muted mb-1.5 block">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="input"
            />
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/20 rounded-lg px-3 py-2 text-danger text-[13px]">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-muted text-[11px] text-center mt-6">
          Default: admin@anotherbox.in / Admin@123
        </p>
      </div>
    </div>
  )
}
