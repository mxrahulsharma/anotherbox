'use client'
import { useState } from 'react'
import { useFetch } from '@/hooks/useFetch'
import { supplierApi, SupplierPayment } from '@/lib/api'
import { formatRupees, formatDate, daysFromNow, PAY_STATUS } from '@/lib/utils'
import { SkeletonRow, SkeletonCard } from '@/components/ui/Skeleton'
import StatusPill from '@/components/ui/StatusPill'
import EmptyState from '@/components/ui/EmptyState'
import Topbar from '@/components/layout/Topbar'

const FILTERS = ['ALL', 'PAID', 'PENDING', 'OVERDUE'] as const

export default function PaymentsPage() {
  const [filter, setFilter] = useState<typeof FILTERS[number]>('ALL')
  const { data, loading } = useFetch(() => supplierApi.payments(), [])

  const payments = (data?.payments ?? []).filter(p => filter === 'ALL' || p.status === filter)

  function overdueDays(p: SupplierPayment) {
    if (p.status !== 'OVERDUE') return null
    return Math.abs(daysFromNow(p.dueDate))
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Payments" />
      <div className="flex-1 overflow-y-auto p-6 space-y-5">

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
          ) : data ? (
            <>
              <div className="card p-5">
                <p className="text-xs text-muted mb-1.5">Total Paid</p>
                <p className="font-syne font-bold text-2xl text-accent">{formatRupees(data.totalPaidPaise)}</p>
              </div>
              <div className="card p-5">
                <p className="text-xs text-muted mb-1.5">Pending</p>
                <p className="font-syne font-bold text-2xl text-warning">{formatRupees(data.totalPendingPaise)}</p>
              </div>
              <div className="card p-5">
                <p className="text-xs text-muted mb-1.5">Overdue</p>
                <p className={`font-syne font-bold text-2xl ${data.totalOverduePaise > 0 ? 'text-danger' : 'text-muted'}`}>
                  {formatRupees(data.totalOverduePaise)}
                </p>
              </div>
            </>
          ) : null}
        </div>

        {/* Filters */}
        <div className="flex gap-1">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-sans border transition-colors ${
                filter === f ? 'bg-accent/10 border-accent/30 text-accent' : 'border-border text-muted hover:text-text'
              }`}
            >{f === 'ALL' ? 'All' : PAY_STATUS[f]?.label ?? f}</button>
          ))}
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-surface2">
              <tr>
                {['Reference', 'Order', 'Amount', 'Due date', 'Paid on', 'Status'].map(h => (
                  <th key={h} className="text-left text-xs text-muted font-sans px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4"><SkeletonRow /></td></tr>
                ))
              ) : payments.length === 0 ? (
                <tr><td colSpan={6}><EmptyState title="No payments" description="Nothing matches the current filter" /></td></tr>
              ) : payments.map(p => {
                const od = overdueDays(p)
                return (
                  <tr key={p.id} className="hover:bg-surface2/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted">{p.reference ?? '—'}</td>
                    <td className="px-4 py-3 text-text font-mono text-xs">
                      {p.purchaseOrder.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3 text-text font-sans">{formatRupees(p.amountPaise)}</td>
                    <td className="px-4 py-3">
                      <span className={od && od > 0 ? 'text-danger' : 'text-muted'}>
                        {formatDate(p.dueDate)}
                        {od && od > 0 ? <span className="ml-1 text-[10px]">(+{od}d)</span> : null}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">{p.paidAt ? formatDate(p.paidAt) : '—'}</td>
                    <td className="px-4 py-3"><StatusPill status={p.status} map={PAY_STATUS} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
