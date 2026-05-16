'use client'
import { useState } from 'react'
import { Topbar } from '@/components/layout/Topbar'
import { StatusPill } from '@/components/ui/StatusPill'
import { Drawer } from '@/components/ui/Drawer'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useFetch } from '@/hooks/useFetch'
import { adminApi, Order, OrderStatus, Rider } from '@/lib/api'
import { formatRupees, formatDateTime, cn } from '@/lib/utils'

const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PICKING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const params = new URLSearchParams()
  if (statusFilter) params.set('status', statusFilter)
  if (search) params.set('search', search)
  params.set('page', String(page))

  const { data, loading, refetch } = useFetch(
    () => adminApi.orders(params.toString()),
    [statusFilter, search, page]
  )

  const { data: riders } = useFetch(() => adminApi.riders(), [])

  async function updateStatus(orderId: string, status: string) {
    setActionLoading(true)
    try {
      await adminApi.updateOrderStatus(orderId, status)
      await refetch()
      if (selectedOrder?.id === orderId) {
        const updated = data?.orders?.find((o) => o.id === orderId)
        if (updated) setSelectedOrder({ ...updated, status: status as OrderStatus })
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error updating status')
    } finally {
      setActionLoading(false)
    }
  }

  async function assignRider(orderId: string, riderId: string) {
    setActionLoading(true)
    try {
      await adminApi.assignRider(orderId, riderId)
      await refetch()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error assigning rider')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Orders" subtitle={data ? `${data.total} total orders` : ''} />

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <SearchIcon />
            <input
              className="input pl-8 w-56 h-8 py-0 text-[13px]"
              placeholder="Search by customer or ID..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => { setStatusFilter(''); setPage(1) }}
              className={cn('text-[12px] px-3 py-1.5 rounded-lg border transition-colors',
                !statusFilter ? 'bg-accent/10 border-accent/30 text-accent' : 'border-border text-muted hover:text-text hover:border-border/60')}
            >
              All
            </button>
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setPage(1) }}
                className={cn('text-[12px] px-3 py-1.5 rounded-lg border transition-colors',
                  statusFilter === s ? 'bg-accent/10 border-accent/30 text-accent' : 'border-border text-muted hover:text-text')}
              >
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Order ID', 'Customer', 'Store', 'Items', 'Total', 'Status', 'Rider', 'Time', ''].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-muted text-[11px] uppercase tracking-wider font-sans font-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} className="border-b border-border">
                      {Array.from({ length: 9 }).map((_, j) => (
                        <td key={j} className="px-4 py-3"><Skeleton className="h-3 w-full" /></td>
                      ))}
                    </tr>
                  ))
                ) : data?.orders?.length ? (
                  data.orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-border table-row-hover"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <td className="px-4 py-3 font-mono text-[12px] text-muted">{order.id.slice(-8).toUpperCase()}</td>
                      <td className="px-4 py-3">
                        <p className="text-text text-[13px]">{order.user?.name}</p>
                        <p className="text-muted text-[11px]">{order.user?.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-muted text-[13px]">{order.store?.name}</td>
                      <td className="px-4 py-3 text-muted text-[13px]">{order.items?.length || 0}</td>
                      <td className="px-4 py-3 text-text text-[13px] font-medium">{formatRupees(order.totalPaise)}</td>
                      <td className="px-4 py-3"><StatusPill status={order.status} size="sm" /></td>
                      <td className="px-4 py-3 text-muted text-[13px]">{order.rider?.name || '—'}</td>
                      <td className="px-4 py-3 text-muted text-[12px]">{formatDateTime(order.createdAt)}</td>
                      <td className="px-4 py-3">
                        <button className="text-muted hover:text-accent text-[12px] transition-colors">View →</button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9}>
                      <EmptyState title="No orders found" description="Try adjusting your filters" />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data && data.pages > 1 && (
            <div className="px-4 py-3 border-t border-border flex items-center justify-between">
              <span className="text-muted text-[12px]">Page {data.page} of {data.pages}</span>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="btn-ghost text-[12px] py-1 px-3 disabled:opacity-30"
                >
                  ← Prev
                </button>
                <button
                  disabled={page === data.pages}
                  onClick={() => setPage(page + 1)}
                  className="btn-ghost text-[12px] py-1 px-3 disabled:opacity-30"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Order detail drawer */}
      <Drawer
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order #${selectedOrder.id.slice(-8).toUpperCase()}` : ''}
      >
        {selectedOrder && (
          <OrderDetail
            order={selectedOrder}
            riders={riders || []}
            onUpdateStatus={(s) => updateStatus(selectedOrder.id, s)}
            onAssignRider={(r) => assignRider(selectedOrder.id, r)}
            loading={actionLoading}
          />
        )}
      </Drawer>
    </div>
  )
}

function OrderDetail({
  order, riders, onUpdateStatus, onAssignRider, loading
}: {
  order: Order
  riders: Rider[]
  onUpdateStatus: (s: string) => void
  onAssignRider: (riderId: string) => void
  loading: boolean
}) {
  const nextStatuses: Record<string, string[]> = {
    PENDING: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['PICKING', 'CANCELLED'],
    PICKING: ['OUT_FOR_DELIVERY', 'CANCELLED'],
    OUT_FOR_DELIVERY: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
  }

  const transitions = nextStatuses[order.status] || []

  return (
    <div className="space-y-5">
      {/* Status */}
      <div className="flex items-center gap-3">
        <StatusPill status={order.status} />
        {order.etaMinutes && <span className="text-muted text-[12px]">ETA: {order.etaMinutes}min</span>}
      </div>

      {/* Customer */}
      <div className="card2 p-4 space-y-2">
        <p className="text-muted text-[11px] uppercase tracking-wider">Customer</p>
        <p className="text-text text-[14px] font-medium">{order.user?.name}</p>
        <p className="text-muted text-[13px]">{order.user?.phone}</p>
        {order.address && (
          <p className="text-muted text-[12px]">{order.address.line1}, {order.address.city}</p>
        )}
      </div>

      {/* Rider */}
      <div className="card2 p-4 space-y-2">
        <p className="text-muted text-[11px] uppercase tracking-wider">Assigned rider</p>
        {order.rider ? (
          <p className="text-text text-[14px]">{order.rider.name} — {order.rider.phone}</p>
        ) : (
          <div className="flex items-center gap-2">
            <select
              className="input text-[13px] h-8 py-0 flex-1"
              onChange={(e) => e.target.value && onAssignRider(e.target.value)}
              disabled={loading}
            >
              <option value="">Select rider...</option>
              {riders.filter((r) => r.status === 'ONLINE').map((r) => (
                <option key={r.id} value={r.id}>{r.name} ({r.store?.name})</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Items */}
      <div>
        <p className="text-muted text-[11px] uppercase tracking-wider mb-2">Items</p>
        <div className="space-y-2">
          {order.items?.map((item, i) => (
            <div key={i} className="flex justify-between items-center py-2 border-b border-border last:border-0">
              <span className="text-text text-[13px]">{item.product?.name}</span>
              <div className="text-right">
                <span className="text-muted text-[12px]">×{item.quantity}</span>
                <span className="text-text text-[13px] ml-2">{formatRupees(item.pricePaise * item.quantity)}</span>
              </div>
            </div>
          ))}
          <div className="flex justify-between pt-2">
            <span className="font-medium text-text text-[13px]">Total</span>
            <span className="font-syne font-700 text-accent text-[15px]">{formatRupees(order.totalPaise)}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      {transitions.length > 0 && (
        <div>
          <p className="text-muted text-[11px] uppercase tracking-wider mb-2">Actions</p>
          <div className="flex flex-wrap gap-2">
            {transitions.map((s) => (
              <button
                key={s}
                onClick={() => onUpdateStatus(s)}
                disabled={loading}
                className={s === 'CANCELLED' ? 'btn-danger' : 'btn-primary'}
              >
                {s === 'CANCELLED' ? 'Cancel order' : `Mark ${s.replace('_', ' ').toLowerCase()}`}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function SearchIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  )
}
