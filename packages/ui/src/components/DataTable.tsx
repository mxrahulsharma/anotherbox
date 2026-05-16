import React from 'react'

interface Column<T> {
  key: string
  header: string
  render?: (row: T) => React.ReactNode
  width?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  onRowClick?: (row: T) => void
  emptyMessage?: string
  loading?: boolean
}

export function DataTable<T extends { id?: string }>({
  columns, data, onRowClick, emptyMessage = 'No data', loading = false
}: DataTableProps<T>) {
  return (
    <div style={{ overflow: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #1c2620' }}>
            {columns.map((col) => (
              <th key={col.key} style={{ textAlign: 'left', padding: '10px 16px', color: '#6b7868', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500, width: col.width }}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #1c2620' }}>
                {columns.map((col) => (
                  <td key={col.key} style={{ padding: '12px 16px' }}>
                    <div style={{ height: 12, borderRadius: 4, background: '#111a15', animation: 'pulse 1.5s infinite' }} />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ padding: 40, textAlign: 'center', color: '#6b7868', fontSize: 13 }}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={row.id || i}
                style={{ borderBottom: '1px solid #1c2620', cursor: onRowClick ? 'pointer' : undefined }}
                onClick={() => onRowClick?.(row)}
                onMouseEnter={(e) => { if (onRowClick) (e.currentTarget as HTMLElement).style.background = '#111a15' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = '' }}
              >
                {columns.map((col) => (
                  <td key={col.key} style={{ padding: '12px 16px', color: '#eae6da', fontSize: 13 }}>
                    {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
