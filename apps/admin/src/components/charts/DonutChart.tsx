'use client'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { formatRupees } from '@/lib/utils'

const COLORS = ['#c8f047', '#47f07a', '#f0a047', '#6b7868', '#f04747', '#47c8f0', '#a047f0', '#f047c8']

interface DonutChartProps {
  data: { name: string; value: number }[]
  height?: number
  valueFormatter?: (v: number) => string
}

export function DonutChart({ data, height = 220, valueFormatter = formatRupees }: DonutChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius="55%"
          outerRadius="80%"
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#0d1210', border: '1px solid #1c2620', borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: '#eae6da' }}
          formatter={(v: number) => [valueFormatter(v), '']}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, color: '#6b7868' }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
