import { useState, useEffect, useCallback, useRef } from 'react'

export default function useApi(fetchFn, { immediate = true, deps = [] } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)
  const mountedRef = useRef(true)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchFn(...args)
      if (mountedRef.current) {
        setData(result.data !== undefined ? result.data : result)
        setLoading(false)
      }
      return result
    } catch (err) {
      if (mountedRef.current) {
        setError(err?.response?.data?.message || err.message || 'Request failed')
        setLoading(false)
      }
      throw err
    }
  }, [fetchFn])

  useEffect(() => {
    mountedRef.current = true
    if (immediate) {
      execute()
    }
    return () => { mountedRef.current = false }
  }, deps)

  return { data, setData, loading, error, execute, refetch: execute }
}
