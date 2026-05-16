'use client'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts'
import { formatRupees } from '@/lib/utils'

interface DataPoint {
  day?: string
  date?: string
  revenue?: number
  store1?: number
  store2?: number
  total?: number
}

interface RevenueBarChartProps {
  data: DataPoint[]
  height?: number
}

export function RevenueBarChart({ data, height = 200 }: RevenueBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="#1c2620" />
        <XAxis dataKey={data[0]?.day !== undefined ? 'day' : 'date'} tick={{ fill: '#6b7868', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#6b7868', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/100).toFixed(0)}`} width={45} />
        <Tooltip
          contentStyle={{ background: '#0d1210', border: '1px solid #1c2620', borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: '#eae6da' }}
          formatter={(v: number) => [formatRupees(v), '']}
          cursor={{ fill: '#1c2620' }}
        />
        <Bar dataKey="store1" name="North" fill="#c8f047" radius={[3, 3, 0, 0]} opacity={0.9} />
        <Bar dataKey="store2" name="South" fill="#6b7868" radius={[3, 3, 0, 0]} opacity={0.7} />
        <Legend wrapperStyle={{ fontSize: 11, color: '#6b7868' }} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function RevenueAreaChart({ data, height = 220 }: RevenueBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="store1Grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#c8f047" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#c8f047" stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="store2Grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6b7868" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#6b7868" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#1c2620" />
        <XAxis dataKey="date" tick={{ fill: '#6b7868', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#6b7868', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/100).toFixed(0)}`} width={45} />
        <Tooltip
          contentStyle={{ background: '#0d1210', border: '1px solid #1c2620', borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: '#eae6da' }}
          formatter={(v: number) => [formatRupees(v), '']}
        />
        <Area type="monotone" dataKey="store1" name="North" stroke="#c8f047" fill="url(#store1Grad)" strokeWidth={2} />
        <Area type="monotone" dataKey="store2" name="South" stroke="#6b7868" fill="url(#store2Grad)" strokeWidth={2} />
        <Legend wrapperStyle={{ fontSize: 11, color: '#6b7868' }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
