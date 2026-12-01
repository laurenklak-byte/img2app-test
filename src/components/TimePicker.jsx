import React, { useEffect, useRef, useState } from 'react'
import { Search, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Clock, Calendar, Copy, ClipboardPaste, ZoomOut, RefreshCw } from 'lucide-react'
import { QUICK_RANGES, REFRESH_OPTIONS, parseTime, rangeLabel, tzInfo, fmtAbs } from '../time.js'

export function useOutside(onClose) {
  const ref = useRef(null)
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && onClose()
    const k = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k) }
  }, [onClose])
  return ref
}

const toolbarBtn = 'h-8 px-2.5 inline-flex items-center gap-2 border border-line bg-panel hover:bg-white/5 text-fg'

function DateInput({ label, value, onChange, valid }) {
  const native = useRef(null)
  return (
    <div className="mb-3">
      <div className="text-[12px] font-medium mb-1">{label}</div>
      <div className="relative flex">
        <input
          className={`field w-full rounded-r-none ${valid ? '' : '!border-[#f2495c]'}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
        />
        <button
          className="h-8 w-9 shrink-0 border border-l-0 border-fieldline rounded-r bg-field flex items-center justify-center hover:bg-white/10"
          onClick={() => native.current?.showPicker?.()}
          aria-label="Open calendar"
        >
          <Calendar size={15} />
        </button>
        <input
          ref={native}
          type="datetime-local"
          step="1"
          className="absolute right-0 bottom-0 w-0 h-0 opacity-0 pointer-events-none"
          onChange={(e) => e.target.value && onChange(fmtAbs(Date.parse(e.target.value)))}
        />
      </div>
    </div>
  )
}

export default function TimePicker({ range, onApply, onShift, onZoomOut, refresh, onRefreshChange, onRefreshNow }) {
  const [open, setOpen] = useState(false)
  const [rOpen, setROpen] = useState(false)
  const [from, setFrom] = useState(range.from)
  const [to, setTo] = useState(range.to)
  const [q, setQ] = useState('')
  const [recent, setRecent] = useState([])
  const ref = useOutside(() => setOpen(false))
  const rRef = useOutside(() => setROpen(false))
  const searchRef = useRef(null)
  const tz = tzInfo()

  useEffect(() => { if (open) { setFrom(range.from); setTo(range.to); setQ(''); setTimeout(() => searchRef.current?.focus(), 0) } }, [open])

  const now = Date.now()
  const f = parseTime(from, now), t = parseTime(to, now, true)
  const fromOk = f != null, toOk = t != null && (f == null || t > f)
  const apply = (r) => {
    onApply(r)
    if (!QUICK_RANGES.some((x) => x.from === r.from && x.to === r.to))
      setRecent((rc) => [r, ...rc.filter((x) => x.from !== r.from || x.to !== r.to)].slice(0, 4))
    setOpen(false)
  }
  const filtered = QUICK_RANGES.filter((r) => r.label.toLowerCase().includes(q.toLowerCase()))
  const refreshLabel = REFRESH_OPTIONS.find((o) => o[1] === refresh)[0]

  return (
    <div className="flex items-center gap-2">
      <div className="flex">
        <button className={`${toolbarBtn} rounded-l w-8 justify-center !px-0`} onClick={() => onShift(-1)} aria-label="Shift back"><ChevronLeft size={16} /></button>
        <div className="relative" ref={ref}>
          <button className={`${toolbarBtn} border-x-0`} onClick={() => setOpen(!open)} aria-expanded={open}>
            <Clock size={15} />
            <span className="text-[14px]">{rangeLabel(range)}</span>
            {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {open && (
            <div className="absolute right-0 top-[38px] z-50 w-[546px] bg-panel border border-line rounded shadow-2xl shadow-black/60 flex flex-col">
              <div className="flex">
                <div className="w-[272px] p-3 pr-4 border-r border-line">
                  <div className="text-[14px] font-medium mb-3">Absolute time range</div>
                  <DateInput label="From" value={from} onChange={setFrom} valid={fromOk} />
                  <DateInput label="To" value={to} onChange={setTo} valid={toOk} />
                  <div className="flex items-center gap-2 mb-4">
                    <button className="btn-icon border border-line" title="Copy time range" onClick={() => navigator.clipboard?.writeText(JSON.stringify({ from, to }))}><Copy size={14} /></button>
                    <button className="btn-icon border border-line" title="Paste time range" onClick={async () => {
                      try { const j = JSON.parse(await navigator.clipboard.readText()); setFrom(j.from); setTo(j.to) } catch { /* ignore */ }
                    }}><ClipboardPaste size={14} /></button>
                    <button
                      disabled={!fromOk || !toOk}
                      onClick={() => apply({ from, to })}
                      className="h-8 px-3 rounded bg-white/90 text-black font-medium text-[14px] hover:bg-white disabled:opacity-40"
                    >Apply time range</button>
                  </div>
                  {recent.length ? (
                    <div className="text-[13px]">
                      <div className="font-medium mb-1">Recently used time ranges</div>
                      {recent.map((r) => (
                        <button key={r.from + r.to} className="block w-full text-left py-1 hover:text-white truncate" onClick={() => apply(r)}>{r.from} to {r.to}</button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[12.5px] text-fg leading-relaxed">
                      It looks like you haven't used this time picker before. As soon as you enter some time intervals, recently used intervals will appear here.
                      <br />
                      <span className="text-link">Use formats like now-6h, now/d or 2026-01-31 08:00:00.</span>
                    </p>
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="p-2 relative">
                    <Search size={14} className="absolute left-4 top-[19px] text-dim" />
                    <input
                      ref={searchRef}
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Search quick ranges"
                      className="field w-full !border-accent pl-8"
                      style={{ backgroundImage: 'none' }}
                    />
                  </div>
                  <ul className="overflow-y-auto h-[330px] px-2 pb-2">
                    {filtered.map((r) => {
                      const sel = r.from === range.from && r.to === range.to
                      return (
                        <li key={r.label}>
                          <button
                            onClick={() => apply(r)}
                            className={`w-full text-left px-3 h-9 rounded-[3px] relative hover:bg-white/10 ${sel ? 'bg-white/10 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-accent before:rounded' : ''}`}
                          >{r.label}</button>
                        </li>
                      )
                    })}
                    {!filtered.length && <li className="text-dim px-3 py-2">No ranges match</li>}
                  </ul>
                </div>
              </div>
              <div className="border-t border-line h-11 px-3 flex items-center justify-between text-[13px]">
                <span><span className="font-medium">Browser Time</span> <span className="text-dim ml-1">{tz.name}</span></span>
                <span className="flex items-center gap-3"><span>{tz.offset}</span><span className="flex items-center gap-1 border border-line rounded px-2 h-7 text-[12px]"><ChevronDown size={13} />Change time settings</span></span>
              </div>
            </div>
          )}
        </div>
        <button className={`${toolbarBtn} w-8 justify-center !px-0 border-r-0`} onClick={() => onShift(1)} aria-label="Shift forward"><ChevronRight size={16} /></button>
        <button className={`${toolbarBtn} rounded-r w-8 justify-center !px-0`} onClick={onZoomOut} aria-label="Zoom out"><ZoomOut size={15} /></button>
      </div>
      <div className="flex" ref={rRef}>
        <button className={`${toolbarBtn} rounded-l w-8 justify-center !px-0`} onClick={onRefreshNow} aria-label="Refresh"><RefreshCw size={14} /></button>
        <div className="relative">
          <button className={`${toolbarBtn} rounded-r border-l-0`} onClick={() => setROpen(!rOpen)}>
            {refreshLabel === 'Off' ? 'Off' : refreshLabel}<ChevronDown size={14} />
          </button>
          {rOpen && (
            <ul className="absolute right-0 top-[38px] z-50 w-[90px] bg-panel border border-line rounded shadow-2xl shadow-black/60 py-1">
              {REFRESH_OPTIONS.map(([l, v]) => (
                <li key={l}>
                  <button className={`w-full text-left px-3 h-8 hover:bg-white/10 ${v === refresh ? 'bg-white/10' : ''}`} onClick={() => { onRefreshChange(v); setROpen(false) }}>{l}</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
