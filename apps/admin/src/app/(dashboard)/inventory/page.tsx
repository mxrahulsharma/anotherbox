'use client'
import { useState } from 'react'
import { Topbar } from '@/components/layout/Topbar'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { useFetch } from '@/hooks/useFetch'
import { adminApi, InventoryItem } from '@/lib/api'
import { formatRupees, cn } from '@/lib/utils'

type Filter = 'all' | 'low' | 'out'

export default function InventoryPage() {
  const [storeFilter, setStoreFilter] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editQty, setEditQty] = useState(0)
  const [saving, setSaving] = useState(false)

  const { data, loading, refetch } = useFetch(
    () => adminApi.inventory(storeFilter || undefined),
    [storeFilter]
  )

  const items = data?.filter((item) => {
    const matchSearch = !search ||
      item.product.name.toLowerCase().includes(search.toLowerCase()) ||
      item.product.category.name.toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      filter === 'all' ? true :
      filter === 'out' ? item.quantity === 0 :
      item.quantity <= item.lowStockThreshold
    return matchSearch && matchFilter
  }) || []

  async function saveQty(item: InventoryItem) {
    setSaving(true)
    try {
      await adminApi.updateInventory(item.product.id, item.store.id, editQty)
      await refetch()
      setEditingId(null)
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error')
    } finally {
      setSaving(false)
    }
  }

  const lowCount = data?.filter((i) => i.quantity <= i.lowStockThreshold && i.quantity > 0).length || 0
  const outCount = data?.filter((i) => i.quantity === 0).length || 0

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Topbar title="Inventory" subtitle="Stock levels across all stores" />

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Summary chips */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="card px-4 py-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-warning" />
            <span className="text-warning text-[13px]">{lowCount} low stock</span>
          </div>
          <div className="card px-4 py-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-danger" />
            <span className="text-danger text-[13px]">{outCount} out of stock</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <SearchIcon />
            <input
              className="input pl-8 w-56 h-8 py-0 text-[13px]"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="input h-8 py-0 text-[13px] w-44"
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
          >
            <option value="">All stores</option>
            <option value="north">North Udhampur</option>
            <option value="south">South Udhampur</option>
          </select>

          {(['all', 'low', 'out'] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn('text-[12px] px-3 py-1.5 rounded-lg border capitalize transition-colors',
                filter === f ? 'bg-accent/10 border-accent/30 text-accent' : 'border-border text-muted hover:text-text')}
            >
              {f === 'all' ? 'All items' : f === 'low' ? 'Low stock' : 'Out of stock'}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Product', 'Category', 'Store', 'Price', 'Stock level', 'Qty', 'Actions'].map((h) => (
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
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j} className="px-4 py-3"><Skeleton className="h-3 w-full" /></td>
                      ))}
                    </tr>
                  ))
                ) : items.length ? (
                  items.map((item) => {
                    const isEditing = editingId === item.id
                    const isLow = item.quantity <= item.lowStockThreshold && item.quantity > 0
                    const isOut = item.quantity === 0

                    return (
                      <tr key={item.id} className={cn('border-b border-border', isOut && 'bg-danger/5', isLow && !isOut && 'bg-warning/5')}>
                        <td className="px-4 py-3">
                          <p className="text-text text-[13px] font-medium">{item.product.name}</p>
                        </td>
                        <td className="px-4 py-3 text-muted text-[13px]">{item.product.category.name}</td>
                        <td className="px-4 py-3 text-muted text-[13px]">{item.store.name}</td>
                        <td className="px-4 py-3 text-text text-[13px]">{formatRupees(item.product.pricePaise)}</td>
                        <td className="px-4 py-3 w-40">
                          <ProgressBar
                            value={item.quantity}
                            max={Math.max(item.quantity, item.lowStockThreshold * 3)}
                            threshold={item.lowStockThreshold}
                            showLabel
                          />
                        </td>
                        <td className="px-4 py-3">
                          {isEditing ? (
                            <input
                              type="number"
                              value={editQty}
                              onChange={(e) => setEditQty(Number(e.target.value))}
                              className="input w-20 h-7 py-0 text-[13px]"
                              min={0}
                              autoFocus
                            />
                          ) : (
                            <span className={cn('font-mono text-[13px]', isOut ? 'text-danger' : isLow ? 'text-warning' : 'text-text')}>
                              {item.quantity}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {isEditing ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => saveQty(item)}
                                disabled={saving}
                                className="btn-primary py-1 px-3 text-[12px]"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="btn-ghost py-1 px-3 text-[12px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => { setEditingId(item.id); setEditQty(item.quantity) }}
                              className="text-muted hover:text-accent text-[12px] transition-colors"
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState title="No items found" description="Try adjusting your search or filters" />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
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
