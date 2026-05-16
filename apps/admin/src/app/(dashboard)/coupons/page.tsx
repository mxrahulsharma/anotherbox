'use client'
import { useState } from 'react'
import { Topbar } from '@/components/layout/Topbar'
import { Modal } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useFetch } from '@/hooks/useFetch'
import { adminApi, Coupon } from '@/lib/api'
import { formatRupees, formatDate, cn } from '@/lib/utils'

export default function CouponsPage() {
  const [addOpen, setAddOpen] = useState(false)
  const { data: coupons, loading, refetch } = useFetch(() => adminApi.coupons(), [])

  async function toggle(coupon: Coupon) {
    try {
      await adminApi.toggleCoupon(coupon.id, !coupon.active)
      await refetch()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error')
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Coupons" subtitle={`${coupons?.length || 0} coupons`} />

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <div className="flex justify-end">
          <button onClick={() => setAddOpen(true)} className="btn-primary">+ Create coupon</button>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Code', 'Type', 'Value', 'Min order', 'Used / Limit', 'Expires', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-muted text-[11px] uppercase tracking-wider font-sans font-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-border">
                      {Array.from({ length: 8 }).map((_, j) => (
                        <td key={j} className="px-4 py-3"><Skeleton className="h-3 w-full" /></td>
                      ))}
                    </tr>
                  ))
                ) : coupons?.length ? (
                  coupons.map((c) => (
                    <tr key={c.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3">
                        <span className="font-mono text-accent text-[13px] bg-accent/10 px-2 py-0.5 rounded">{c.code}</span>
                      </td>
                      <td className="px-4 py-3 text-muted text-[13px]">
                        {c.type === 'PERCENT' ? 'Percent off' : 'Flat off'}
                      </td>
                      <td className="px-4 py-3 text-text text-[13px] font-medium">
                        {c.type === 'PERCENT' ? `${c.value}%` : formatRupees(c.value)}
                        {c.maxDiscountPaise && <span className="text-muted text-[11px] ml-1">max {formatRupees(c.maxDiscountPaise)}</span>}
                      </td>
                      <td className="px-4 py-3 text-muted text-[13px]">{formatRupees(c.minOrderPaise)}</td>
                      <td className="px-4 py-3 text-muted text-[13px]">
                        {c.usageCount}{c.usageLimit ? `/${c.usageLimit}` : ''}
                      </td>
                      <td className="px-4 py-3 text-muted text-[13px]">
                        {c.expiresAt ? formatDate(c.expiresAt) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('badge text-[11px]',
                          c.active ? 'text-success border-success/30 bg-success/10' : 'text-muted border-border bg-surface2')}>
                          <span className={cn('w-1 h-1 rounded-full', c.active ? 'bg-success' : 'bg-muted')} />
                          {c.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggle(c)}
                          className={cn('text-[12px] transition-colors', c.active ? 'text-danger hover:text-danger/80' : 'text-accent hover:text-accent/80')}
                        >
                          {c.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8}><EmptyState title="No coupons yet" action={<button onClick={() => setAddOpen(true)} className="btn-primary">Create your first coupon</button>} /></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <CreateCouponModal open={addOpen} onClose={() => setAddOpen(false)} onSuccess={refetch} />
    </div>
  )
}

function CreateCouponModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState({
    code: '', type: 'PERCENT', value: '', minOrderPaise: '0',
    maxDiscountPaise: '', usageLimit: '', expiresAt: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function update(k: string, v: string) { setForm((f) => ({ ...f, [k]: v })) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await adminApi.createCoupon({
        code: form.code.toUpperCase(),
        type: form.type as 'PERCENT' | 'FLAT',
        value: Number(form.value),
        minOrderPaise: Number(form.minOrderPaise),
        maxDiscountPaise: form.maxDiscountPaise ? Number(form.maxDiscountPaise) : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        expiresAt: form.expiresAt || null,
      })
      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Create coupon">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="text-[12px] text-muted mb-1.5 block">Coupon code</label>
            <input className="input uppercase" required value={form.code} onChange={(e) => update('code', e.target.value.toUpperCase())} placeholder="SAVE20" />
          </div>
          <div>
            <label className="text-[12px] text-muted mb-1.5 block">Type</label>
            <select className="input" value={form.type} onChange={(e) => update('type', e.target.value)}>
              <option value="PERCENT">Percent off</option>
              <option value="FLAT">Flat off (paise)</option>
            </select>
          </div>
          <div>
            <label className="text-[12px] text-muted mb-1.5 block">
              {form.type === 'PERCENT' ? 'Percent (e.g. 20)' : 'Amount (paise)'}
            </label>
            <input type="number" className="input" required value={form.value} onChange={(e) => update('value', e.target.value)} min={0} />
          </div>
          <div>
            <label className="text-[12px] text-muted mb-1.5 block">Min order (paise)</label>
            <input type="number" className="input" value={form.minOrderPaise} onChange={(e) => update('minOrderPaise', e.target.value)} min={0} />
          </div>
          <div>
            <label className="text-[12px] text-muted mb-1.5 block">Max discount (paise, optional)</label>
            <input type="number" className="input" value={form.maxDiscountPaise} onChange={(e) => update('maxDiscountPaise', e.target.value)} min={0} />
          </div>
          <div>
            <label className="text-[12px] text-muted mb-1.5 block">Usage limit (optional)</label>
            <input type="number" className="input" value={form.usageLimit} onChange={(e) => update('usageLimit', e.target.value)} min={0} />
          </div>
          <div>
            <label className="text-[12px] text-muted mb-1.5 block">Expires at (optional)</label>
            <input type="date" className="input" value={form.expiresAt} onChange={(e) => update('expiresAt', e.target.value)} />
          </div>
        </div>
        {error && <p className="text-danger text-[13px]">{error}</p>}
        <div className="flex gap-2 pt-2">
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Creating…' : 'Create coupon'}
          </button>
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
        </div>
      </form>
    </Modal>
  )
}
