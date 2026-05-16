import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  max: number
  threshold?: number
  showLabel?: boolean
  size?: 'sm' | 'md'
}

export function ProgressBar({ value, max, threshold, showLabel, size = 'md' }: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  const isLow = threshold !== undefined && value <= threshold
  const isOut = value === 0

  const color = isOut ? 'bg-danger' : isLow ? 'bg-warning' : 'bg-accent'

  return (
    <div className="flex items-center gap-2 w-full">
      <div className={cn('flex-1 rounded-full bg-border overflow-hidden', size === 'sm' ? 'h-1' : 'h-1.5')}>
        <div
          className={cn('h-full rounded-full transition-all', color)}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className={cn('text-[11px] font-sans w-8 text-right shrink-0', isOut ? 'text-danger' : isLow ? 'text-warning' : 'text-muted')}>
          {value}
        </span>
      )}
    </div>
  )
}
