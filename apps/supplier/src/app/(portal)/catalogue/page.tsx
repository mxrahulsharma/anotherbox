'use client'
import { useState } from 'react'
import { useFetch } from '@/hooks/useFetch'
import { supplierApi, CatalogueProduct } from '@/lib/api'
import { formatRupees } from '@/lib/utils'
import { SkeletonRow } from '@/components/ui/Skeleton'
import EmptyState from '@/components/ui/EmptyState'
import Topbar from '@/components/layout/Topbar'

function TrendIcon({ trend }: { trend: CatalogueProduct['trend'] }) {
  if (trend === 'up') return (
    <span className="text-accent text-xs flex items-center gap-0.5">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M18 15l-6-6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
      Up
    </span>
  )
  if (trend === 'down') return (
    <span className="text-danger text-xs flex items-center gap-0.5">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
      Down
    </span>
  )
  return <span className="text-muted text-xs">Stable</span>
}

function DemandBar({ weekly, monthly }: { weekly: number; monthly: number }) {
  const pct = monthly > 0 ? Math.min((weekly / (monthly / 4)) * 100, 100) : 0
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 bg-surface2 rounded-full overflow-hidden">
        <div className="h-full bg-accent/70 rounded-full" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[10px] text-muted">{weekly}/wk</span>
    </div>
  )
}

export default function CataloguePage() {
  const [search, setSearch]   = useState('')
  const [category, setCategory] = useState('ALL')

  const params = search ? `q=${encodeURIComponent(search)}` : undefined
  const { data, loading } = useFetch(() => supplierApi.catalogue(params), [search])

  const products = data?.products ?? []
  const categories = ['ALL', ...Array.from(new Set(products.map(p => p.category.name))).sort()]

  const filtered = products.filter(p =>
    (category === 'ALL' || p.category.name === category)
  )

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Catalogue" />
      <div className="flex-1 overflow-y-auto p-6 space-y-4">

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="input sm:w-64" placeholder="Search products…" />
          <div className="flex gap-1 flex-wrap">
            {categories.map(c => (
              <button key={c} onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-sans border transition-colors ${
                  category === c ? 'bg-accent/10 border-accent/30 text-accent' : 'border-border text-muted hover:text-text'
                }`}
              >{c}</button>
            ))}
          </div>
        </div>

        {/* Stats row */}
        {data && (
          <p className="text-xs text-muted">{data.total} product{data.total !== 1 ? 's' : ''} in catalogue</p>
        )}

        {/* Table */}
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-surface2">
              <tr>
                {['Product', 'Category', 'Price', 'Weekly demand', 'Monthly demand', 'Stock', 'Trend'].map(h => (
                  <th key={h} className="text-left text-xs text-muted font-sans px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4"><SkeletonRow /></td></tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState title="No products" description="Try a different search or category" /></td></tr>
              ) : filtered.map(p => (
                <tr key={p.id} className="hover:bg-surface2/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-text">{p.name}</p>
                    <p className="text-[11px] text-muted mt-0.5">{p.weightGrams}g</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{p.category.name}</td>
                  <td className="px-4 py-3 text-text">{formatRupees(p.pricePaise)}</td>
                  <td className="px-4 py-3">
                    <DemandBar weekly={p.weeklyDemand} monthly={p.monthlyDemand} />
                  </td>
                  <td className="px-4 py-3 text-muted">{p.monthlyDemand}</td>
                  <td className="px-4 py-3">
                    <span className={p.currentStock === 0 ? 'text-danger' : p.currentStock < 10 ? 'text-warning' : 'text-text'}>
                      {p.currentStock}
                    </span>
                  </td>
                  <td className="px-4 py-3"><TrendIcon trend={p.trend} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
