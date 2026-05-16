'use client'
import { useAuthStore } from '@/lib/auth'

export default function Topbar({ title }: { title: string }) {
  const supplier = useAuthStore(s => s.supplier)
  const initial  = supplier?.name?.[0]?.toUpperCase() ?? 'S'

  return (
    <header className="h-14 bg-surface border-b border-border flex items-center justify-between px-6 shrink-0">
      <h1 className="font-syne font-bold text-lg text-text">{title}</h1>
      <div className="flex items-center gap-3">
        {supplier && (
          <div className="text-right hidden sm:block">
            <p className="text-xs text-text font-sans leading-none">{supplier.name}</p>
            <p className="text-[11px] text-muted mt-0.5">{supplier.email}</p>
          </div>
        )}
        <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center">
          <span className="font-syne font-bold text-accent text-sm">{initial}</span>
        </div>
      </div>
    </header>
  )
}
