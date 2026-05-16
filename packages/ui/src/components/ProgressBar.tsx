import React from 'react'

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
  const color = isOut ? '#f04747' : isLow ? '#f0a047' : '#c8f047'
  const height = size === 'sm' ? 4 : 6

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
      <div style={{ flex: 1, borderRadius: 99, background: '#1c2620', overflow: 'hidden', height }}>
        <div style={{ width: `${pct}%`, height: '100%', borderRadius: 99, background: color, transition: 'width 0.3s' }} />
      </div>
      {showLabel && (
        <span style={{ fontSize: 11, color, width: 28, textAlign: 'right', flexShrink: 0 }}>{value}</span>
      )}
    </div>
  )
}
