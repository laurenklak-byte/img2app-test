import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { resolveRange, calculateInterval, SECOND, MINUTE, HOUR, DAY } from '../lib/time.js'
import { useAppState } from './AppState.jsx'

export const REFRESH_INTERVALS = ['', 'auto', '5s', '10s', '30s', '1m', '5m', '15m', '30m', '1h', '2h', '1d']

export function intervalToMs(iv) {
  const m = String(iv).match(/^(\d+)(s|m|h|d)$/)
  if (!m) return null
  const n = parseInt(m[1], 10)
  return n * { s: SECOND, m: MINUTE, h: HOUR, d: DAY }[m[2]]
}

/**
 * Dashboard time state synced with the URL (?from=&to=&refresh=).
 */
export function useTimeRange(dashboard) {
  const [params, setParams] = useSearchParams()
  const { timeZone, fiscalYearStartMonth } = useAppState()
  const raw = useMemo(
    () => ({
      from: params.get('from') || dashboard.time.from,
      to: params.get('to') || dashboard.time.to,
    }),
    [params, dashboard.time.from, dashboard.time.to],
  )
  const refreshInterval = params.has('refresh') ? params.get('refresh') : dashboard.refresh || ''
  const [now, setNow] = useState(() => Date.now())
  const [loading, setLoading] = useState(false)
  const [refreshTick, setRefreshTick] = useState(0)
  const loadTimer = useRef(null)

  const flashLoading = useCallback(() => {
    setLoading(true)
    clearTimeout(loadTimer.current)
    loadTimer.current = setTimeout(() => setLoading(false), 450)
  }, [])

  useEffect(() => () => clearTimeout(loadTimer.current), [])

  const range = useMemo(() => resolveRange(raw, now, timeZone, fiscalYearStartMonth), [raw, now, timeZone, fiscalYearStartMonth])

  const refresh = useCallback(() => {
    setNow(Date.now())
    setRefreshTick((t) => t + 1)
    flashLoading()
  }, [flashLoading])

  const setRaw = useCallback(
    (next) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev)
          p.set('from', next.from)
          p.set('to', next.to)
          return p
        },
        { replace: false },
      )
      setNow(Date.now())
      flashLoading()
    },
    [setParams, flashLoading],
  )

  const setRefreshInterval = useCallback(
    (iv) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev)
          p.set('refresh', iv)
          return p
        },
        { replace: true },
      )
    },
    [setParams],
  )

  // auto refresh
  const span = range.to - range.from
  useEffect(() => {
    if (!refreshInterval) return
    let ms = intervalToMs(refreshInterval)
    if (refreshInterval === 'auto') ms = Math.max(5 * SECOND, calculateInterval(span, 400))
    if (!ms) return
    const id = setInterval(refresh, ms)
    return () => clearInterval(id)
  }, [refreshInterval, refresh, span])

  return { raw, range, now, refresh, setRaw, refreshInterval, setRefreshInterval, loading, refreshTick }
}
