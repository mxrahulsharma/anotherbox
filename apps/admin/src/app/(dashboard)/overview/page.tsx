'use client'
import { Topbar } from '@/components/layout/Topbar'
import { KpiCard } from '@/components/ui/KpiCard'
import { StatusPill } from '@/components/ui/StatusPill'
import { SkeletonCard, Skeleton } from '@/components/ui/Skeleton'
import { RevenueBarChart } from '@/components/charts/RevenueChart'
import { useFetch } from '@/hooks/useFetch'
import { adminApi, DashboardKpi, Order } from '@/lib/api'
import { formatRupees, formatTime } from '@/lib/utils'

export default function OverviewPage() {
  const { data, loading, error } = useFetch<DashboardKpi>(
    () => adminApi.dashboard(),
    [],
    { refreshInterval: 15000 }
  )

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Overview" subtitle="Live operations dashboard" />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          ) : data ? (
            <>
              <KpiCard
                label="Orders today"
                value={data.ordersToday}
                delta={data.ordersDelta}
                icon={<BoxIcon />}
                accent
              />
              <KpiCard
                label="Revenue today"
                value={formatRupees(data.revenueToday)}
                delta={data.revenueDelta}
                icon={<RupeeIcon />}
                accent
              />
              <KpiCard
                label="Avg delivery"
                value={`${data.avgDeliveryMinutes}m`}
                delta={data.avgDelta * -1}
                deltaLabel="vs yesterday (lower is better)"
                icon={<ClockIcon />}
              />
              <KpiCard
                label="Active riders"
                value={`${data.activeRiders}/${data.totalRiders}`}
                icon={<BikeIcon />}
              />
            </>
          ) : null}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Weekly revenue chart */}
          <div className="xl:col-span-2 card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-syne font-700 text-text text-[15px]">Weekly revenue</h2>
              <span className="text-muted text-[12px]">Last 7 days</span>
            </div>
            {loading ? (
              <Skeleton className="h-48 w-full" />
            ) : data?.weeklyRevenue ? (
              <RevenueBarChart data={data.weeklyRevenue} height={180} />
            ) : null}
          </div>

          {/* Low stock alerts */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-syne font-700 text-text text-[15px]">Low stock</h2>
              <span className="text-[11px] bg-warning/10 text-warning border border-warning/20 px-2 py-0.5 rounded-full">
                {data?.lowStockAlerts?.length || 0} items
              </span>
            </div>
            <div className="space-y-2.5">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
              ) : data?.lowStockAlerts?.length ? (
                data.lowStockAlerts.slice(0, 6).map((a, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-text text-[13px] font-medium">{a.product}</p>
                      <p className="text-muted text-[11px]">{a.store}</p>
                    </div>
                    <span className={`font-mono text-[13px] font-semibold ${a.qty === 0 ? 'text-danger' : 'text-warning'}`}>
                      {a.qty}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-muted text-[13px] text-center py-6">All stock levels OK</p>
              )}
            </div>
          </div>
        </div>

        {/* Live orders table */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-syne font-700 text-text text-[15px]">Live orders</h2>
            <div className="flex items-center gap-1.5 text-muted text-[12px]">
              <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse-dot" />
              Auto-refresh 15s
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Order ID', 'Customer', 'Store', 'Status', 'Items', 'Total', 'Time'].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-muted text-[11px] uppercase tracking-wider font-sans font-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-border">
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j} className="px-5 py-3"><Skeleton className="h-3 w-full" /></td>
                      ))}
                    </tr>
                  ))
                ) : data?.liveOrders?.length ? (
                  data.liveOrders.map((order) => <LiveOrderRow key={order.id} order={order} />)
                ) : (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-muted text-[13px]">
                      No active orders right now
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top products */}
        {data?.topProducts && data.topProducts.length > 0 && (
          <div className="card p-5">
            <h2 className="font-syne font-700 text-text text-[15px] mb-4">Top products today</h2>
            <div className="space-y-2">
              {data.topProducts.slice(0, 5).map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-muted text-[12px] w-4">{i + 1}.</span>
                  <span className="text-text text-[13px] flex-1">{p.name}</span>
                  <span className="font-mono text-accent text-[13px]">{p.orders} orders</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function LiveOrderRow({ order }: { order: Order }) {
  return (
    <tr className="border-b border-border table-row-hover">
      <td className="px-5 py-3 font-mono text-[12px] text-muted">{order.id.slice(-8).toUpperCase()}</td>
      <td className="px-5 py-3 text-text text-[13px]">{order.user?.name}</td>
      <td className="px-5 py-3 text-muted text-[13px]">{order.store?.name}</td>
      <td className="px-5 py-3"><StatusPill status={order.status} size="sm" /></td>
      <td className="px-5 py-3 text-muted text-[13px]">{order.items?.length || 0}</td>
      <td className="px-5 py-3 text-text text-[13px] font-medium">{formatRupees(order.totalPaise)}</td>
      <td className="px-5 py-3 text-muted text-[12px]">{formatTime(order.createdAt)}</td>
    </tr>
  )
}

// Icons
function BoxIcon() {
  return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
  </svg>
}
function RupeeIcon() {
  return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
    <line x1="6" y1="3" x2="18" y2="3"/><line x1="6" y1="8" x2="18" y2="8"/>
    <line x1="6" y1="21" x2="12" y2="8"/><path d="M6 8h5a4 4 0 0 1 0 8H6"/>
  </svg>
}
function ClockIcon() {
  return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
}
function BikeIcon() {
  return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
    <circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/>
    <path d="M15 6h-3l-2 5.5M5.5 17.5l3-7h7l2 7"/><path d="M12 6l2 5.5"/>
  </svg>
}
