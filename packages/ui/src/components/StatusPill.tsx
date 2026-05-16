import React from 'react'
import { STATUS_LABELS } from '../lib/utils'

const STATUS_COLORS: Record<string, { text: string; bg: string; border: string; dot: string }> = {
  PENDING:          { text: '#f0a047', bg: 'rgba(240,160,71,0.1)', border: 'rgba(240,160,71,0.3)', dot: '#f0a047' },
  CONFIRMED:        { text: '#c8f047', bg: 'rgba(200,240,71,0.1)', border: 'rgba(200,240,71,0.3)', dot: '#c8f047' },
  PICKING:          { text: '#c8f047', bg: 'rgba(200,240,71,0.1)', border: 'rgba(200,240,71,0.3)', dot: '#c8f047' },
  OUT_FOR_DELIVERY: { text: '#47f07a', bg: 'rgba(71,240,122,0.1)', border: 'rgba(71,240,122,0.3)', dot: '#47f07a' },
  DELIVERED:        { text: '#6b7868', bg: '#111a15', border: '#1c2620', dot: '#6b7868' },
  CANCELLED:        { text: '#f04747', bg: 'rgba(240,71,71,0.1)', border: 'rgba(240,71,71,0.3)', dot: '#f04747' },
  ONLINE:           { text: '#47f07a', bg: 'rgba(71,240,122,0.1)', border: 'rgba(71,240,122,0.3)', dot: '#47f07a' },
  OFFLINE:          { text: '#6b7868', bg: '#111a15', border: '#1c2620', dot: '#6b7868' },
  ON_DELIVERY:      { text: '#c8f047', bg: 'rgba(200,240,71,0.1)', border: 'rgba(200,240,71,0.3)', dot: '#c8f047' },
}

interface StatusPillProps {
  status: string
  size?: 'sm' | 'md'
}

export function StatusPill({ status, size = 'md' }: StatusPillProps) {
  const colors = STATUS_COLORS[status] || { text: '#6b7868', bg: '#111a15', border: '#1c2620', dot: '#6b7868' }
  const label = STATUS_LABELS[status] || status

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      fontSize: size === 'sm' ? 10 : 11,
      color: colors.text,
      background: colors.bg,
      border: `1px solid ${colors.border}`,
      borderRadius: 999,
      padding: size === 'sm' ? '1px 6px' : '2px 8px',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: colors.dot, flexShrink: 0 }} />
      {label}
    </span>
  )
}
