interface KpiCardProps {
  label: string
  value: string | number
  delta?: number
  deltaLabel?: string
  icon: React.ReactNode
  accent?: boolean
}

export function KpiCard({ label, value, delta, deltaLabel, icon, accent }: KpiCardProps) {
  const positive = delta !== undefined && delta >= 0

  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-muted text-[12px] font-sans uppercase tracking-wider">{label}</span>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${accent ? 'bg-accent/15 text-accent' : 'bg-surface2 text-muted'}`}>
          {icon}
        </div>
      </div>
      <div>
        <div className={`font-syne font-700 text-3xl ${accent ? 'text-accent' : 'text-text'}`}>{value}</div>
        {delta !== undefined && (
          <div className={`text-[12px] font-sans mt-1 ${positive ? 'text-success' : 'text-danger'}`}>
            {positive ? '↑' : '↓'} {Math.abs(delta)}% {deltaLabel || 'vs yesterday'}
          </div>
        )}
      </div>
    </div>
  )
}
