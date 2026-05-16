'use client'
import { useState } from 'react'
import { Topbar } from '@/components/layout/Topbar'
import { Drawer } from '@/components/ui/Drawer'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatusPill } from '@/components/ui/StatusPill'
import { useFetch } from '@/hooks/useFetch'
import { adminApi, Customer, Order } from '@/lib/api'
import { formatRupees, formatDate, formatDateTime } from '@/lib/utils'

export default function CustomersPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

  const params = new URLSearchParams()
  if (search) params.set('search', search)
  params.set('page', String(page))

  const { data, loading } = useFetch(
    () => adminApi.customers(params.toString()),
    [search, page]
  )

  const { data: customerDetail } = useFetch(
    () => selectedCustomer ? adminApi.customerDetail(selectedCustomer.id) : Promise.resolve(null),
    [selectedCustomer?.id]
  )

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Customers" subtitle={data ? `${data.total} registered customers` : ''} />

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Search */}
        <div className="relative w-72">
          <SearchIcon />
          <input
            className="input pl-8 h-8 py-0 text-[13px]"
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Customer', 'Phone', 'Joined', 'Orders', 'Total spent', ''].map((h) => (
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
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-4 py-3"><Skeleton className="h-3 w-full" /></td>
                      ))}
                    </tr>
                  ))
                ) : data?.customers?.length ? (
                  data.customers.map((c) => (
                    <tr
                      key={c.id}
                      className="border-b border-border table-row-hover"
                      onClick={() => setSelectedCustomer(c)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-surface2 border border-border flex items-center justify-center shrink-0">
                            <span className="text-muted text-[11px] font-medium">{c.name?.charAt(0)}</span>
                          </div>
                          <span className="text-text text-[13px]">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted text-[13px]">{c.phone}</td>
                      <td className="px-4 py-3 text-muted text-[13px]">{formatDate(c.createdAt)}</td>
                      <td className="px-4 py-3 text-text text-[13px]">{c.orderCount}</td>
                      <td className="px-4 py-3 text-accent text-[13px] font-medium">{formatRupees(c.totalSpentPaise)}</td>
                      <td className="px-4 py-3 text-muted text-[12px] hover:text-accent transition-colors">View →</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState title="No customers found" />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {data && data.total > 20 && (
            <div className="px-4 py-3 border-t border-border flex items-center justify-between">
              <span className="text-muted text-[12px]">{data.total} total customers</span>
              <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn-ghost text-[12px] py-1 px-3 disabled:opacity-30">← Prev</button>
                <button disabled={data.customers.length < 20} onClick={() => setPage(page + 1)} className="btn-ghost text-[12px] py-1 px-3 disabled:opacity-30">Next →</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Customer drawer */}
      <Drawer
        open={!!selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.name || ''}
      >
        {customerDetail && <CustomerDetail customer={customerDetail} />}
      </Drawer>
    </div>
  )
}

function CustomerDetail({ customer }: { customer: Customer }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center">
          <span className="font-syne font-700 text-accent text-lg">{customer.name?.charAt(0)}</span>
        </div>
        <div>
          <p className="font-syne font-700 text-text text-lg">{customer.name}</p>
          <p className="text-muted text-[13px]">{customer.phone}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="card2 p-4 text-center">
          <p className="font-syne font-700 text-text text-2xl">{customer.orderCount}</p>
          <p className="text-muted text-[11px] mt-1">Total orders</p>
        </div>
        <div className="card2 p-4 text-center">
          <p className="font-syne font-700 text-accent text-2xl">{formatRupees(customer.totalSpentPaise)}</p>
          <p className="text-muted text-[11px] mt-1">Total spent</p>
        </div>
      </div>

      <div>
        <p className="text-muted text-[11px] uppercase tracking-wider mb-3">Order history</p>
        {customer.orders?.length ? (
          <div className="space-y-2">
            {customer.orders.slice(0, 10).map((order: Order) => (
              <div key={order.id} className="card2 p-3 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[12px] text-muted">{order.id.slice(-8).toUpperCase()}</p>
                  <p className="text-muted text-[11px]">{formatDateTime(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-text text-[13px] font-medium">{formatRupees(order.totalPaise)}</p>
                  <StatusPill status={order.status} size="sm" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted text-[13px] text-center py-6">No orders yet</p>
        )}
      </div>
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
