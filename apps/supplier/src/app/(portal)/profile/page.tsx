'use client'
import { useState, useEffect } from 'react'
import { useFetch } from '@/hooks/useFetch'
import { supplierApi, Supplier } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { Skeleton } from '@/components/ui/Skeleton'
import Topbar from '@/components/layout/Topbar'
import { useAuthStore } from '@/lib/auth'

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill={i < Math.round(rating) ? '#c8f047' : 'none'}
          stroke={i < Math.round(rating) ? '#c8f047' : '#6b7868'} strokeWidth="1.5">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
      <span className="text-sm text-muted ml-1">{rating.toFixed(1)}</span>
    </div>
  )
}

export default function ProfilePage() {
  const { data: profile, loading } = useFetch(() => supplierApi.profile(), [])
  const setAuth = useAuthStore(s => s.setAuth)
  const token   = useAuthStore(s => s.token)

  const [editing, setEditing]   = useState(false)
  const [saving, setSaving]     = useState(false)
  const [success, setSuccess]   = useState(false)
  const [error, setError]       = useState<string | null>(null)

  const [form, setForm] = useState<Partial<Supplier>>({})

  useEffect(() => {
    if (profile) setForm({
      name: profile.name,
      phone: profile.phone,
      gstNumber: profile.gstNumber ?? '',
      address: profile.address ?? '',
    })
  }, [profile])

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      const updated = await supplierApi.updateProfile(form)
      if (token) setAuth(updated, token)
      setEditing(false)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const p = profile

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Profile" />
      <div className="flex-1 overflow-y-auto p-6 max-w-2xl space-y-6">

        {success && (
          <div className="bg-accent/10 border border-accent/30 rounded-lg px-4 py-2.5 text-accent text-sm">
            Profile updated successfully.
          </div>
        )}
        {error && (
          <div className="bg-danger/10 border border-danger/30 rounded-lg px-4 py-2.5 text-danger text-sm">{error}</div>
        )}

        {/* Header */}
        <div className="card p-6 flex items-center gap-5">
          {loading ? (
            <>
              <Skeleton className="w-16 h-16 rounded-full shrink-0" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
            </>
          ) : p && (
            <>
              <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                <span className="font-syne font-bold text-accent text-2xl">{p.name[0]?.toUpperCase()}</span>
              </div>
              <div>
                <h2 className="font-syne font-bold text-xl text-text">{p.name}</h2>
                <p className="text-sm text-muted mt-0.5">{p.email}</p>
                <div className="mt-2"><StarRating rating={p.rating} /></div>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs text-muted">Active since</p>
                <p className="text-sm text-text mt-0.5">{formatDate(p.activeSince)}</p>
              </div>
            </>
          )}
        </div>

        {/* Edit form */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-syne font-semibold text-text">Business Details</h3>
            {!editing ? (
              <button onClick={() => setEditing(true)} className="btn-ghost">Edit</button>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="btn-ghost">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary">
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            )}
          </div>

          {[
            { label: 'Business name', key: 'name' as const },
            { label: 'Phone number', key: 'phone' as const },
            { label: 'GST number', key: 'gstNumber' as const },
            { label: 'Address', key: 'address' as const },
          ].map(field => (
            <div key={field.key}>
              <label className="text-xs text-muted block mb-1.5">{field.label}</label>
              {editing ? (
                <input
                  className="input"
                  value={form[field.key] ?? ''}
                  onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                  placeholder={field.label}
                />
              ) : loading ? (
                <Skeleton className="h-4 w-48" />
              ) : (
                <p className="text-sm text-text">{(p as Supplier | null)?.[field.key] || <span className="text-muted">Not set</span>}</p>
              )}
            </div>
          ))}
        </div>

        {/* Read-only info */}
        {p && (
          <div className="card p-6 space-y-3">
            <h3 className="font-syne font-semibold text-text mb-2">Account Info</h3>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Email</span>
              <span className="text-text">{p.email}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Supplier ID</span>
              <span className="text-text font-mono text-xs">{p.id}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Rating</span>
              <StarRating rating={p.rating} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
