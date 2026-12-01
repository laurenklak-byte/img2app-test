import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { load, save } from '../lib/storage.js'

const AppStateContext = createContext(null)

export function AppStateProvider({ children }) {
  const [starred, setStarred] = useState(() => load('starred', []))
  const [recent, setRecent] = useState(() => load('recent', ['grafana-play-home']))
  const [recentRanges, setRecentRanges] = useState(() => load('recentRanges', []))
  const [timeZone, setTimeZoneState] = useState(() => load('timeZone', 'browser'))
  const [fiscalYearStartMonth, setFiscalState] = useState(() => load('fiscalYearStartMonth', 0))
  const [menuDocked, setMenuDockedState] = useState(() => load('menuDocked', true))
  const [menuOpen, setMenuOpenState] = useState(() => load('menuOpen', true))
  const [promoDismissed, setPromoDismissed] = useState(() => load('promoDismissed', false))
  const [toasts, setToasts] = useState([])
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const toastId = useRef(1)

  const toggleStar = useCallback((uid) => {
    setStarred((prev) => {
      const next = prev.includes(uid) ? prev.filter((u) => u !== uid) : [...prev, uid]
      save('starred', next)
      return next
    })
  }, [])

  const addRecent = useCallback((uid) => {
    setRecent((prev) => {
      const next = [uid, ...prev.filter((u) => u !== uid)].slice(0, 12)
      save('recent', next)
      return next
    })
  }, [])

  const clearRecent = useCallback(() => {
    setRecent([])
    save('recent', [])
  }, [])

  const addRecentRange = useCallback((range) => {
    setRecentRanges((prev) => {
      const next = [range, ...prev.filter((r) => !(r.from === range.from && r.to === range.to))].slice(0, 4)
      save('recentRanges', next)
      return next
    })
  }, [])

  const setTimeZone = useCallback((tz) => {
    setTimeZoneState(tz)
    save('timeZone', tz)
  }, [])

  const setFiscalYearStartMonth = useCallback((m) => {
    setFiscalState(m)
    save('fiscalYearStartMonth', m)
  }, [])

  const setMenuDocked = useCallback((v) => {
    setMenuDockedState(v)
    save('menuDocked', v)
  }, [])

  const setMenuOpen = useCallback((v) => {
    setMenuOpenState(v)
    save('menuOpen', v)
  }, [])

  const dismissPromo = useCallback(() => {
    setPromoDismissed(true)
    save('promoDismissed', true)
  }, [])

  const notify = useCallback((message, kind = 'success', detail) => {
    const id = toastId.current++
    setToasts((prev) => [...prev, { id, message, kind, detail }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000)
  }, [])

  const dismissToast = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), [])

  const value = useMemo(
    () => ({
      starred,
      toggleStar,
      recent,
      addRecent,
      clearRecent,
      recentRanges,
      addRecentRange,
      timeZone,
      setTimeZone,
      fiscalYearStartMonth,
      setFiscalYearStartMonth,
      menuDocked,
      setMenuDocked,
      menuOpen,
      setMenuOpen,
      promoDismissed,
      dismissPromo,
      toasts,
      notify,
      dismissToast,
      paletteOpen,
      setPaletteOpen,
      chatOpen,
      setChatOpen,
      shortcutsOpen,
      setShortcutsOpen,
    }),
    [starred, toggleStar, recent, addRecent, clearRecent, recentRanges, addRecentRange, timeZone, setTimeZone, fiscalYearStartMonth, setFiscalYearStartMonth, menuDocked, setMenuDocked, menuOpen, setMenuOpen, promoDismissed, dismissPromo, toasts, notify, dismissToast, paletteOpen, chatOpen, shortcutsOpen],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider')
  return ctx
}
