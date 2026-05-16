'use client'
import { useState, useEffect, useCallback, useRef } from 'react'

export function useFetch<T>(
  fetcher: () => Promise<T>,
  deps: unknown[] = [],
  options: { refreshInterval?: number } = {}
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const mountedRef = useRef(true)

  const load = useCallback(async () => {
    try {
      setError(null)
      const result = await fetcher()
      if (mountedRef.current) setData(result)
    } catch (e) {
      if (mountedRef.current) setError(e instanceof Error ? e.message : 'Error')
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    mountedRef.current = true
    setLoading(true)
    load()

    if (options.refreshInterval) {
      const id = setInterval(load, options.refreshInterval)
      return () => { mountedRef.current = false; clearInterval(id) }
    }
    return () => { mountedRef.current = false }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load])

  return { data, loading, error, refetch: load }
}
