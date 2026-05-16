'use client'
import { useState, useCallback } from 'react'
import { useFetch } from '@/hooks/useFetch'
import { supplierApi, PurchaseOrder } from '@/lib/api'
import { formatRupees, formatDate, daysFromNow, PO_STATUS } from '@/lib/utils'
import { SkeletonRow } from '@/components/ui/Skeleton'
import StatusPill from '@/components/ui/StatusPill'
import Drawer from '@/components/ui/Drawer'
import EmptyState from '@/components/ui/EmptyState'
import Topbar from '@/components/layout/Topbar'

const STATUSES = ['ALL', 'PENDING', 'CONFIRMED', 'DISPATCHED', 'FULFILLED', 'CANCELLED']

export default function OrdersPage() {
  const [filter, setFilter]     = useState('ALL')
  const [search, setSearch]     = useState('')
  const [selected, setSelected] = useState<PurchaseOrder | null>(null)
  const [fulfilling, setFulfilling] = useState(false)

  const params = filter !== 'ALL' ? `status=${filter}` : undefined
  const { data, loading, refetch } = useFetch(() => supplierApi.orders(params), [filter])

  const orders = (data?.orders ?? []).filter(o =>
    !search || o.store.name.toLowerCase().includes(search.toLowerCase()) || o.id.includes(search)
  )

  const handleFulfill = useCallback(async (id: string) => {
    setFulfilling(true)
    try {
      await supplierApi.fulfillOrder(id)
      refetch()
      setSelected(null)
    } catch {}
    finally { setFulfilling(false) }
  }, [refetch])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Purchase Orders" />
      <div className="flex-1 overflow-y-auto p-6 space-y-4">

        {/* Summary chips */}
        {data && (
          <div className="flex gap-3">
            {[
              { label: 'Total', val: data.total },
              { label: 'Pending', val: data.pending },
              { label: 'Fulfilled', val: data.fulfilled },
            ].map(c => (
              <div key={c.label} className="card px-4 py-2 text-center">
                <p className="text-xs text-muted">{c.label}</p>
                <p className="font-syne font-bold text-xl text-text">{c.val}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-1 flex-wrap">
            {STATUSES.map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-sans border transition-colors ${
                  filter === s ? 'bg-accent/10 border-accent/30 text-accent' : 'border-border text-muted hover:text-text hover:border-border/60'
                }`}
              >{s === 'ALL' ? 'All' : PO_STATUS[s]?.label ?? s}</button>
            ))}
          </div>
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="input sm:w-56 sm:ml-auto" placeholder="Search by store or ID…" />
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-surface2">
              <tr>
                {['Order ID', 'Store', 'Items', 'Total', 'Expected by', 'Status', ''].map(h => (
                  <th key={h} className="text-left text-xs text-muted font-sans px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4"><SkeletonRow /></td></tr>
                ))
              ) : orders.length === 0 ? (
                <tr><td colSpan={7}><EmptyState title="No orders found" description="Try a different filter or search term" /></td></tr>
              ) : orders.map(o => {
                const days = daysFromNow(o.expectedBy)
                return (
                  <tr key={o.id} className="hover:bg-surface2/50 transition-colors">
                    <td className="px-4 py-3 text-text font-mono text-xs">{o.id.slice(-8).toUpperCase()}</td>
                    <td className="px-4 py-3 text-text">{o.store.name}</td>
                    <td className="px-4 py-3 text-muted">{o.items.length} item{o.items.length !== 1 ? 's' : ''}</td>
                    <td className="px-4 py-3 text-text">{formatRupees(o.totalPaise)}</td>
                    <td className="px-4 py-3">
                      <span className={days < 0 ? 'text-danger' : days === 0 ? 'text-warning' : 'text-muted'}>
                        {days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? 'Today' : `${days}d`}
                      </span>
                    </td>
                    <td className="px-4 py-3"><StatusPill status={o.status} map={PO_STATUS} /></td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(o)} className="text-xs text-accent hover:underline">View</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail drawer */}
      <Drawer open={!!selected} onClose={() => setSelected(null)} title="Order Details">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted">Order ID</p>
                <p className="font-mono text-sm text-text mt-0.5">{selected.id.toUpperCase()}</p>
              </div>
              <StatusPill status={selected.status} map={PO_STATUS} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="card2 p-3">
                <p className="text-xs text-muted mb-0.5">Store</p>
                <p className="text-text">{selected.store.name}</p>
              </div>
              <div className="card2 p-3">
                <p className="text-xs text-muted mb-0.5">Total</p>
                <p className="text-text font-syne font-bold">{formatRupees(selected.totalPaise)}</p>
              </div>
              <div className="card2 p-3">
                <p className="text-xs text-muted mb-0.5">Created</p>
                <p className="text-text">{formatDate(selected.createdAt)}</p>
              </div>
              <div className="card2 p-3">
                <p className="text-xs text-muted mb-0.5">Expected by</p>
                <p className="text-text">{formatDate(selected.expectedBy)}</p>
              </div>
            </div>

            {selected.notes && (
              <div className="card2 p-3">
                <p className="text-xs text-muted mb-1">Notes</p>
                <p className="text-sm text-text">{selected.notes}</p>
              </div>
            )}

            {/* Items */}
            <div>
              <p className="text-xs text-muted mb-2">Items</p>
              <div className="space-y-2">
                {selected.items.map(item => (
                  <div key={item.id} className="card2 p-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-text">{item.product.name}</p>
                      <p className="text-xs text-muted">{item.product.category.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-text">×{item.quantityOrdered}</p>
                      <p className="text-xs text-muted">{formatRupees(item.unitPricePaise)} each</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {(selected.status === 'CONFIRMED' || selected.status === 'DISPATCHED') && (
              <button
                onClick={() => handleFulfill(selected.id)}
                disabled={fulfilling}
                className="btn-primary w-full"
              >
                {fulfilling ? 'Marking fulfilled…' : 'Mark as Fulfilled'}
              </button>
            )}
          </div>
        )}
      </Drawer>
    </div>
  )
}
