'use client'
import { useState } from 'react'
import { Topbar } from '@/components/layout/Topbar'
import { StatusPill } from '@/components/ui/StatusPill'
import { Modal } from '@/components/ui/Modal'
import { Drawer } from '@/components/ui/Drawer'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useFetch } from '@/hooks/useFetch'
import { adminApi, Rider } from '@/lib/api'
import { formatRupees, cn } from '@/lib/utils'

export default function RidersPage() {
  const [addOpen, setAddOpen] = useState(false)
  const [selectedRider, setSelectedRider] = useState<Rider | null>(null)
  const [statusFilter, setStatusFilter] = useState('')

  const { data: riders, loading, refetch } = useFetch(() => adminApi.riders(), [])

  const filtered = riders?.filter((r) => !statusFilter || r.status === statusFilter) || []

  const online = riders?.filter((r) => r.status === 'ONLINE').length || 0
  const onDelivery = riders?.filter((r) => r.status === 'ON_DELIVERY').length || 0
  const offline = riders?.filter((r) => r.status === 'OFFLINE').length || 0

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Riders" subtitle={`${riders?.length || 0} delivery partners`} />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Online', count: online, color: 'text-success', bg: 'bg-success/10 border-success/20' },
            { label: 'On delivery', count: onDelivery, color: 'text-accent', bg: 'bg-accent/10 border-accent/20' },
            { label: 'Offline', count: offline, color: 'text-muted', bg: 'bg-surface2 border-border' },
          ].map(({ label, count, color, bg }) => (
            <div key={label} className={`card p-4 flex items-center gap-3 border ${bg}`}>
              <span className={`font-syne font-700 text-3xl ${color}`}>{count}</span>
              <span className={`text-[13px] font-sans ${color}`}>{label}</span>
            </div>
          ))}
        </div>

        {/* Filters + Add button */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {['', 'ONLINE', 'ON_DELIVERY', 'OFFLINE'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn('text-[12px] px-3 py-1.5 rounded-lg border transition-colors',
                  statusFilter === s ? 'bg-accent/10 border-accent/30 text-accent' : 'border-border text-muted hover:text-text')}
              >
                {s || 'All'}
              </button>
            ))}
          </div>
          <button onClick={() => setAddOpen(true)} className="btn-primary">
            + Add rider
          </button>
        </div>

        {/* Rider cards grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card p-5 space-y-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-full" />
              </div>
            ))}
          </div>
        ) : filtered.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((rider) => (
              <RiderCard key={rider.id} rider={rider} onClick={() => setSelectedRider(rider)} />
            ))}
          </div>
        ) : (
          <EmptyState title="No riders found" />
        )}
      </div>

      {/* Add rider modal */}
      <AddRiderModal open={addOpen} onClose={() => setAddOpen(false)} onSuccess={refetch} />

      {/* Rider detail drawer */}
      <Drawer
        open={!!selectedRider}
        onClose={() => setSelectedRider(null)}
        title={selectedRider?.name || ''}
      >
        {selectedRider && <RiderDetail rider={selectedRider} />}
      </Drawer>
    </div>
  )
}

function RiderCard({ rider, onClick }: { rider: Rider; onClick: () => void }) {
  return (
    <div
      className="card p-5 cursor-pointer hover:border-accent/20 transition-colors"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-syne font-700 text-text text-[15px]">{rider.name}</h3>
          <p className="text-muted text-[12px]">{rider.phone}</p>
        </div>
        <StatusPill status={rider.status} size="sm" />
      </div>

      <div className="text-muted text-[12px] mb-3">{rider.vehicleType} · {rider.store?.name}</div>

      <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border">
        <div>
          <p className="text-muted text-[10px] uppercase tracking-wider">Orders</p>
          <p className="font-syne font-700 text-text text-[16px]">{rider.ordersCompleted}</p>
        </div>
        <div>
          <p className="text-muted text-[10px] uppercase tracking-wider">Earnings</p>
          <p className="font-syne font-700 text-accent text-[15px]">{formatRupees(rider.totalEarningsPaise)}</p>
        </div>
        <div>
          <p className="text-muted text-[10px] uppercase tracking-wider">Rating</p>
          <p className="font-syne font-700 text-text text-[16px]">{rider.rating?.toFixed(1) || '—'}</p>
        </div>
      </div>
    </div>
  )
}

function RiderDetail({ rider }: { rider: Rider }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center">
          <span className="font-syne font-700 text-accent text-lg">{rider.name.charAt(0)}</span>
        </div>
        <div>
          <p className="font-syne font-700 text-text text-lg">{rider.name}</p>
          <p className="text-muted text-[13px]">{rider.phone}</p>
        </div>
        <div className="ml-auto"><StatusPill status={rider.status} /></div>
      </div>

      <div className="card2 p-4 space-y-3">
        <Row label="Vehicle" value={rider.vehicleType} />
        <Row label="Store" value={rider.store?.name} />
        <Row label="Orders completed" value={String(rider.ordersCompleted)} />
        <Row label="Total earnings" value={formatRupees(rider.totalEarningsPaise)} accent />
        <Row label="Rating" value={rider.rating?.toFixed(1) || '—'} />
      </div>
    </div>
  )
}

function Row({ label, value, accent }: { label: string; value?: string; accent?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-muted text-[12px]">{label}</span>
      <span className={cn('text-[13px] font-medium', accent ? 'text-accent' : 'text-text')}>{value || '—'}</span>
    </div>
  )
}

function AddRiderModal({ open, onClose, onSuccess }: { open: boolean; onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState({ name: '', phone: '', vehicleType: 'BIKE', pin: '', storeId: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function update(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await adminApi.createRider(form)
      onSuccess()
      onClose()
      setForm({ name: '', phone: '', vehicleType: 'BIKE', pin: '', storeId: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add new rider">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-[12px] text-muted mb-1.5 block">Full name</label>
          <input className="input" required value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Rider name" />
        </div>
        <div>
          <label className="text-[12px] text-muted mb-1.5 block">Phone number</label>
          <input className="input" required value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+91..." />
        </div>
        <div>
          <label className="text-[12px] text-muted mb-1.5 block">Vehicle type</label>
          <select className="input" value={form.vehicleType} onChange={(e) => update('vehicleType', e.target.value)}>
            <option value="BIKE">Bike</option>
            <option value="SCOOTER">Scooter</option>
            <option value="CYCLE">Cycle</option>
          </select>
        </div>
        <div>
          <label className="text-[12px] text-muted mb-1.5 block">PIN (4 digits)</label>
          <input className="input" required maxLength={4} value={form.pin} onChange={(e) => update('pin', e.target.value)} placeholder="1234" />
        </div>
        {error && <p className="text-danger text-[13px]">{error}</p>}
        <div className="flex gap-2 pt-2">
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Adding…' : 'Add rider'}
          </button>
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
        </div>
      </form>
    </Modal>
  )
}
