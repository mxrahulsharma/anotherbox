export function formatRupees(paise: number): string {
  return `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
export function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
export function cn(...cls: (string | undefined | null | false)[]): string {
  return cls.filter(Boolean).join(' ')
}
export function daysFromNow(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000)
}

export const PO_STATUS: Record<string, { label: string; color: string; dot: string }> = {
  PENDING:    { label: 'Pending',    color: 'text-warning border-warning/30 bg-warning/10',  dot: 'bg-warning' },
  CONFIRMED:  { label: 'Confirmed',  color: 'text-accent  border-accent/30  bg-accent/10',   dot: 'bg-accent' },
  DISPATCHED: { label: 'Dispatched', color: 'text-accent  border-accent/30  bg-accent/10',   dot: 'bg-accent' },
  FULFILLED:  { label: 'Fulfilled',  color: 'text-muted   border-border      bg-surface2',   dot: 'bg-muted' },
  CANCELLED:  { label: 'Cancelled',  color: 'text-danger  border-danger/30  bg-danger/10',   dot: 'bg-danger' },
}

export const PAY_STATUS: Record<string, { label: string; color: string }> = {
  PAID:    { label: 'Paid',    color: 'text-success border-success/30 bg-success/10' },
  PENDING: { label: 'Pending', color: 'text-warning border-warning/30 bg-warning/10' },
  OVERDUE: { label: 'Overdue', color: 'text-danger  border-danger/30  bg-danger/10' },
}
