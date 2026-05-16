'use client'
import { useState } from 'react'
import { useAuthStore } from '@/lib/auth'
import { cn } from '@/lib/utils'

interface TopbarProps {
  title: string
  subtitle?: string
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const [search, setSearch] = useState('')
  const { user } = useAuthStore()

  return (
    <header className="h-16 border-b border-border bg-surface px-6 flex items-center justify-between shrink-0">
      <div>
        <h1 className="font-syne font-700 text-text text-[18px]">{title}</h1>
        {subtitle && <p className="text-muted text-[12px] font-sans">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-8 w-48 text-[13px] h-8 py-0"
          />
        </div>

        {/* Store selector */}
        <select className="input text-[12px] h-8 py-0 w-36">
          <option value="">All stores</option>
          <option value="north">North Udhampur</option>
          <option value="south">South Udhampur</option>
        </select>

        {/* Notification bell */}
        <button className="w-8 h-8 rounded-lg hover:bg-surface2 flex items-center justify-center text-muted hover:text-text transition-colors relative">
          <BellIcon />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accent rounded-full" />
        </button>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center">
          <span className="font-syne font-700 text-accent text-[13px]">
            {user?.name?.charAt(0) || 'A'}
          </span>
        </div>
      </div>
    </header>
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
function BellIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  )
}
