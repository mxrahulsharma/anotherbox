'use client'
import { Topbar } from '@/components/layout/Topbar'
import { StatusPill } from '@/components/ui/StatusPill'
import { Skeleton } from '@/components/ui/Skeleton'
import { useFetch } from '@/hooks/useFetch'
import { adminApi } from '@/lib/api'
import { formatRupees, formatDateTime } from '@/lib/utils'

export default function AlertsPage() {
  const { data, loading, refetch } = useFetch(
    () => adminApi.alerts(),
    [],
    { refreshInterval: 30000 }
  )

  const totalAlerts =
    (data?.lowStock?.length || 0) +
    (data?.outOfStock?.length || 0) +
    (data?.stuckOrders?.length || 0) +
    (data?.offlineRiders?.length || 0)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar
        title="Alerts"
        subtitle={loading ? 'Loading…' : `${totalAlerts} active alerts`}
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-muted text-[12px]">
            <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse-dot" />
            Auto-refresh every 30s
          </div>
          <button onClick={refetch} className="btn-ghost text-[12px]">Refresh now</button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Out of stock */}
          <AlertSection
            title="Out of stock"
            count={data?.outOfStock?.length || 0}
            severity="danger"
            loading={loading}
          >
            {data?.outOfStock?.map((item, i) => (
              <div key={i} className="flex justify-between items-center py-2.5 border-b border-border last:border-0">
                <div>
                  <p className="text-text text-[13px] font-medium">{item.productName}</p>
                  <p className="text-muted text-[11px]">{item.storeName}</p>
                </div>
                <span className="badge text-danger border-danger/30 bg-danger/10 text-[11px]">Out of stock</span>
              </div>
            ))}
          </AlertSection>

          {/* Low stock */}
          <AlertSection
            title="Low stock"
            count={data?.lowStock?.length || 0}
            severity="warning"
            loading={loading}
          >
            {data?.lowStock?.map((item, i) => (
              <div key={i} className="flex justify-between items-center py-2.5 border-b border-border last:border-0">
                <div>
                  <p className="text-text text-[13px] font-medium">{item.productName}</p>
                  <p className="text-muted text-[11px]">{item.storeName}</p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-warning text-[13px] font-semibold">{item.quantity}</span>
                  <p className="text-muted text-[10px]">threshold: {item.threshold}</p>
                </div>
              </div>
            ))}
          </AlertSection>

          {/* Stuck orders */}
          <AlertSection
            title="Stuck orders"
            count={data?.stuckOrders?.length || 0}
            severity="warning"
            description="Orders that haven't moved status in over 15 minutes"
            loading={loading}
          >
            {data?.stuckOrders?.map((order) => (
              <div key={order.id} className="flex justify-between items-center py-2.5 border-b border-border last:border-0">
                <div>
                  <p className="text-text text-[13px] font-mono">{order.id.slice(-8).toUpperCase()}</p>
                  <p className="text-muted text-[11px]">{order.user?.name} · {formatDateTime(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <StatusPill status={order.status} size="sm" />
                  <p className="text-text text-[13px] font-medium mt-1">{formatRupees(order.totalPaise)}</p>
                </div>
              </div>
            ))}
          </AlertSection>

          {/* Offline riders */}
          <AlertSection
            title="Offline riders"
            count={data?.offlineRiders?.length || 0}
            severity="muted"
            description="Riders who have been offline during active delivery hours"
            loading={loading}
          >
            {data?.offlineRiders?.map((rider) => (
              <div key={rider.id} className="flex justify-between items-center py-2.5 border-b border-border last:border-0">
                <div>
                  <p className="text-text text-[13px] font-medium">{rider.name}</p>
                  <p className="text-muted text-[11px]">{rider.phone} · {rider.store?.name}</p>
                </div>
                <StatusPill status={rider.status} size="sm" />
              </div>
            ))}
          </AlertSection>
        </div>
      </div>
    </div>
  )
}

function AlertSection({
  title, count, severity, description, loading, children
}: {
  title: string
  count: number
  severity: 'danger' | 'warning' | 'muted'
  description?: string
  loading: boolean
  children?: React.ReactNode
}) {
  const colorMap = {
    danger: { dot: 'bg-danger', badge: 'bg-danger/10 text-danger border-danger/20' },
    warning: { dot: 'bg-warning', badge: 'bg-warning/10 text-warning border-warning/20' },
    muted: { dot: 'bg-muted', badge: 'bg-surface2 text-muted border-border' },
  }
  const colors = colorMap[severity]

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${colors.dot}`} />
          <h2 className="font-syne font-700 text-text text-[15px]">{title}</h2>
        </div>
        <span className={`badge border ${colors.badge} text-[11px]`}>{count} alert{count !== 1 ? 's' : ''}</span>
      </div>

      {description && <p className="text-muted text-[12px] mb-3">{description}</p>}

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
        </div>
      ) : count === 0 ? (
        <div className="py-6 text-center">
          <span className="text-success text-[13px]">✓ All clear</span>
        </div>
      ) : (
        <div>{children}</div>
      )}
    </div>
  )
}
