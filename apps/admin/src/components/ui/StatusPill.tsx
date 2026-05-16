import { STATUS_CONFIG, cn } from '@/lib/utils'

interface StatusPillProps {
  status: string
  size?: 'sm' | 'md'
}

export function StatusPill({ status, size = 'md' }: StatusPillProps) {
  const config = STATUS_CONFIG[status] || { label: status, color: 'text-muted border-border bg-surface2' }
  return (
    <span className={cn('badge', config.color, size === 'sm' ? 'text-[10px] px-1.5' : '')}>
      <span className={cn('w-1 h-1 rounded-full', getDotColor(status))} />
      {config.label}
    </span>
  )
}

function getDotColor(status: string) {
  if (['CONFIRMED', 'PICKING', 'ON_DELIVERY'].includes(status)) return 'bg-accent'
  if (['OUT_FOR_DELIVERY', 'ONLINE'].includes(status)) return 'bg-success'
  if (['PENDING'].includes(status)) return 'bg-warning'
  if (['CANCELLED'].includes(status)) return 'bg-danger'
  return 'bg-muted'
}
