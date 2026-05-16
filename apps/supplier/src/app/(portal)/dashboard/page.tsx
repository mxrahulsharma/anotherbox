'use client'
import { useFetch } from '@/hooks/useFetch'
import { supplierApi, SupplierMetrics, ScheduleEntry } from '@/lib/api'
import { formatRupees, formatDate, formatDateShort } from '@/lib/utils'
import { SkeletonCard, Skeleton } from '@/components/ui/Skeleton'
import Topbar from '@/components/layout/Topbar'

function KpiCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="card p-5">
      <p className="text-xs text-muted font-sans mb-2">{label}</p>
      <p className={`font-syne font-bold text-2xl ${accent ? 'text-accent' : 'text-text'}`}>{value}</p>
      {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
    </div>
  )
}

function ActivityBar({ data }: { data: SupplierMetrics['recentActivity'] }) {
  const max = Math.max(...data.map(d => d.revenuePaise), 1)
  return (
    <div className="card p-5">
      <p className="text-xs text-muted font-sans mb-4">Weekly Revenue</p>
      <div className="flex items-end gap-2 h-28">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full rounded-t bg-accent/80 min-h-[4px]"
              style={{ height: `${Math.max((d.revenuePaise / max) * 100, 4)}%` }}
            />
            <span className="text-[10px] text-muted">{formatDateShort(d.date)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ScheduleCard({ entry }: { entry: ScheduleEntry }) {
  const statusColor = entry.status === 'TODAY' ? 'text-accent' : entry.status === 'UPCOMING' ? 'text-text' : 'text-muted'
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <div className="text-center min-w-[40px]">
        <p className="text-[10px] text-muted">{new Date(entry.date).toLocaleDateString('en-IN', { month: 'short' })}</p>
        <p className="font-syne font-bold text-lg text-text leading-none">{new Date(entry.date).getDate()}</p>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text font-sans">{entry.store.name}</p>
        <p className="text-xs text-muted mt-0.5 truncate">
          {entry.items.map(it => `${it.quantity}× ${it.productName}`).join(', ')}
        </p>
      </div>
      <span className={`text-xs font-sans ${statusColor}`}>{entry.status}</span>
    </div>
  )
}

export default function DashboardPage() {
  const { data: metrics, loading: mLoading } = useFetch(() => supplierApi.metrics(), [])
  const { data: schedule, loading: sLoading } = useFetch(() => supplierApi.schedule(), [])

  const fulfilPct = metrics ? Math.round(metrics.fulfilmentRate * 100) : 0
  const onTimePct = metrics ? Math.round(metrics.onTimeDeliveryRate * 100) : 0

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Dashboard" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {mLoading ? (
            Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          ) : metrics ? (
            <>
              <KpiCard label="Revenue this month" value={formatRupees(metrics.totalRevenuePaise)} accent />
              <KpiCard label="Orders this month" value={String(metrics.totalOrdersThisMonth)} sub={`${metrics.pendingOrders} pending`} />
              <KpiCard label="Fulfilment rate" value={`${fulfilPct}%`} sub={fulfilPct >= 90 ? 'Excellent' : fulfilPct >= 75 ? 'Good' : 'Needs attention'} />
              <KpiCard label="Avg lead time" value={`${metrics.avgLeadDays}d`} sub={`${onTimePct}% on time`} />
            </>
          ) : null}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Activity chart */}
          <div className="lg:col-span-2">
            {mLoading ? <Skeleton className="h-52 w-full" /> :
             metrics?.recentActivity?.length ? <ActivityBar data={metrics.recentActivity} /> : null}
          </div>

          {/* Rate gauges */}
          <div className="space-y-4">
            {mLoading ? <Skeleton className="h-52 w-full" /> : metrics && (
              <div className="card p-5 space-y-4">
                <p className="text-xs text-muted font-sans">Performance</p>
                {[
                  { label: 'Fulfilment rate', pct: fulfilPct },
                  { label: 'On-time delivery', pct: onTimePct },
                ].map(row => (
                  <div key={row.label}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-muted">{row.label}</span>
                      <span className="text-text font-sans">{row.pct}%</span>
                    </div>
                    <div className="h-1.5 bg-surface2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.pct >= 90 ? 'bg-accent' : row.pct >= 70 ? 'bg-warning' : 'bg-danger'}`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming schedule */}
        <div className="card p-5">
          <p className="text-xs text-muted font-sans mb-1">Upcoming Deliveries</p>
          {sLoading ? (
            <div className="space-y-3 mt-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : schedule?.length ? (
            <div>{schedule.slice(0, 8).map(e => <ScheduleCard key={e.id} entry={e} />)}</div>
          ) : (
            <p className="text-muted text-sm py-6 text-center">No upcoming deliveries</p>
          )}
        </div>

      </div>
    </div>
  )
}
