import React from 'react'

interface KpiCardProps {
  label: string
  value: string | number
  delta?: number
  deltaLabel?: string
  icon?: React.ReactNode
  accent?: boolean
}

export function KpiCard({ label, value, delta, deltaLabel, icon, accent }: KpiCardProps) {
  const positive = delta !== undefined && delta >= 0

  return (
    <div style={{ background: '#0d1210', border: '1px solid #1c2620', borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#6b7868', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</span>
        {icon && (
          <div style={{ width: 36, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: accent ? 'rgba(200,240,71,0.15)' : '#111a15', color: accent ? '#c8f047' : '#6b7868' }}>
            {icon}
          </div>
        )}
      </div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 700, color: accent ? '#c8f047' : '#eae6da' }}>{value}</div>
        {delta !== undefined && (
          <div style={{ fontSize: 12, marginTop: 4, color: positive ? '#47f07a' : '#f04747' }}>
            {positive ? '↑' : '↓'} {Math.abs(delta)}% {deltaLabel || 'vs yesterday'}
          </div>
        )}
      </div>
    </div>
  )
}
