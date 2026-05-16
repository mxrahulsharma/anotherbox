'use client'
import { useState } from 'react'
import { Topbar } from '@/components/layout/Topbar'
import { Skeleton } from '@/components/ui/Skeleton'
import { RevenueAreaChart } from '@/components/charts/RevenueChart'
import { DonutChart } from '@/components/charts/DonutChart'
import { useFetch } from '@/hooks/useFetch'
import { adminApi } from '@/lib/api'
import { formatRupees, cn } from '@/lib/utils'

type Range = '7d' | '30d' | '90d'

export default function RevenuePage() {
  const [range, setRange] = useState<Range>('7d')

  const { data, loading } = useFetch(
    () => adminApi.revenue(`range=${range}`),
    [range]
  )

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Revenue" subtitle="Financial overview by store and category" />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Range picker + summary */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-1.5">
            {(['7d', '30d', '90d'] as Range[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn('text-[12px] px-3 py-1.5 rounded-lg border transition-colors',
                  range === r ? 'bg-accent/10 border-accent/30 text-accent' : 'border-border text-muted hover:text-text')}
              >
                {r === '7d' ? '7 days' : r === '30d' ? '30 days' : '90 days'}
              </button>
            ))}
          </div>

          {data && (
            <div className="flex gap-6">
              <div>
                <p className="text-muted text-[11px] uppercase tracking-wider">Total revenue</p>
                <p className="font-syne font-700 text-accent text-2xl">{formatRupees(data.totalRevenue)}</p>
              </div>
              <div>
                <p className="text-muted text-[11px] uppercase tracking-wider">Total orders</p>
                <p className="font-syne font-700 text-text text-2xl">{data.totalOrders}</p>
              </div>
              <div>
                <p className="text-muted text-[11px] uppercase tracking-wider">Avg order value</p>
                <p className="font-syne font-700 text-text text-2xl">
                  {data.totalOrders > 0 ? formatRupees(Math.round(data.totalRevenue / data.totalOrders)) : '—'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Revenue area chart */}
        <div className="card p-5">
          <h2 className="font-syne font-700 text-text text-[15px] mb-4">Revenue — North vs South</h2>
          {loading ? (
            <Skeleton className="h-52 w-full" />
          ) : data?.daily ? (
            <RevenueAreaChart data={data.daily} height={220} />
          ) : null}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* Category donut */}
          <div className="card p-5">
            <h2 className="font-syne font-700 text-text text-[15px] mb-4">Revenue by category</h2>
            {loading ? (
              <Skeleton className="h-48 w-full" />
            ) : data?.byCategory ? (
              <DonutChart data={data.byCategory} height={220} />
            ) : null}
          </div>

          {/* Top products table */}
          <div className="card p-5">
            <h2 className="font-syne font-700 text-text text-[15px] mb-4">Top products</h2>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
              </div>
            ) : data?.topProducts?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 text-muted text-[11px] uppercase tracking-wider">#</th>
                      <th className="text-left py-2 text-muted text-[11px] uppercase tracking-wider">Product</th>
                      <th className="text-right py-2 text-muted text-[11px] uppercase tracking-wider">Orders</th>
                      <th className="text-right py-2 text-muted text-[11px] uppercase tracking-wider">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topProducts.map((p, i) => (
                      <tr key={i} className="border-b border-border last:border-0">
                        <td className="py-3 text-muted text-[12px]">{i + 1}</td>
                        <td className="py-3 text-text text-[13px]">{p.name}</td>
                        <td className="py-3 text-muted text-[13px] text-right">{p.orders}</td>
                        <td className="py-3 text-accent text-[13px] font-medium text-right">{formatRupees(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-muted text-[13px] text-center py-8">No data for this period</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
