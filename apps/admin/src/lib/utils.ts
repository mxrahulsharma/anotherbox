export function formatRupees(paise: number): string {
  return `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit',
  })
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

export const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  PENDING:           { label: 'Pending',          color: 'text-warning border-warning/30 bg-warning/10' },
  CONFIRMED:         { label: 'Confirmed',         color: 'text-accent border-accent/30 bg-accent/10' },
  PICKING:           { label: 'Picking',           color: 'text-accent border-accent/30 bg-accent/10' },
  OUT_FOR_DELIVERY:  { label: 'Out for delivery',  color: 'text-success border-success/30 bg-success/10' },
  DELIVERED:         { label: 'Delivered',         color: 'text-muted border-border bg-surface2' },
  CANCELLED:         { label: 'Cancelled',         color: 'text-danger border-danger/30 bg-danger/10' },
  ONLINE:            { label: 'Online',            color: 'text-success border-success/30 bg-success/10' },
  OFFLINE:           { label: 'Offline',           color: 'text-muted border-border bg-surface2' },
  ON_DELIVERY:       { label: 'On delivery',       color: 'text-accent border-accent/30 bg-accent/10' },
}
