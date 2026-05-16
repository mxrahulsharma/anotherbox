import { cn } from '@/lib/utils'

export default function StatusPill({ status, map }: {
  status: string
  map: Record<string, { label: string; color: string; dot?: string }>
}) {
  const cfg = map[status] ?? { label: status, color: 'text-muted border-border bg-surface2' }
  return (
    <span className={cn('badge', cfg.color)}>
      {cfg.dot && <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />}
      {cfg.label}
    </span>
  )
}
