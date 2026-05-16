export function formatRupees(paise: number): string {
  return `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit',
  });
}

export const STATUS_LABEL: Record<string, string> = {
  PENDING:           'Order placed',
  CONFIRMED:         'Order confirmed',
  PICKING:           'Picking your items',
  OUT_FOR_DELIVERY:  'Out for delivery',
  DELIVERED:         'Delivered',
  CANCELLED:         'Cancelled',
};

export const STATUS_COLOR: Record<string, string> = {
  PENDING:           'text-warning',
  CONFIRMED:         'text-accent',
  PICKING:           'text-accent',
  OUT_FOR_DELIVERY:  'text-success',
  DELIVERED:         'text-muted',
  CANCELLED:         'text-danger',
};

export function pluralize(n: number, word: string): string {
  return `${n} ${word}${n !== 1 ? 's' : ''}`;
}
