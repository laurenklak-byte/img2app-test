import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { Icons } from '../icons.jsx'
import { Tooltip, ToolbarGroup, ToolbarButton, useClickOutside, Select, cx } from '../ui.jsx'
import { useAppState } from '../../state/AppState.jsx'
import { copyText } from '../../lib/storage.js'
import {
  QUICK_RANGES,
  describeRange,
  displayTimeInput,
  findQuickRange,
  parseDateMath,
  timeZoneInfo,
  formatTime,
  zonedParts,
  fromZoned,
  resolveTz,
  shiftRange,
  zoomOutRange,
  isRelative,
} from '../../lib/time.js'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const TIME_ZONES = [
  { value: 'browser', label: 'Browser Time' },
  { value: 'utc', label: 'Coordinated Universal Time (UTC)' },
  { value: 'America/New_York', label: 'America/New_York' },
  { value: 'America/Chicago', label: 'America/Chicago' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles' },
  { value: 'Europe/London', label: 'Europe/London' },
  { value: 'Europe/Stockholm', label: 'Europe/Stockholm' },
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney' },
]

function validate(text, tz, roundUp) {
  if (!text.trim()) return 'Please enter a date or "now"'
  const v = parseDateMath(text, Date.now(), roundUp, tz)
  if (v == null) return 'Please enter a past date or "now"'
  return null
}

/** Normalizes an input value: relative expressions stay, absolute dates become epoch ms strings. */
function normalize(text, tz, roundUp) {
  const t = text.trim()
  if (isRelative(t)) return t
  const v = parseDateMath(t, Date.now(), roundUp, tz)
  return v == null ? t : String(v)
}

// ---------------------------------------------------------------------------
function Calendar({ tz, from, to, onPick, onClose }) {
  const zone = resolveTz(tz)
  const initial = zonedParts(from ?? Date.now(), zone)
  const [view, setView] = useState({ y: initial.year, m: initial.month })
  const [anchor, setAnchor] = useState(null)
  const first = fromZoned(view.y, view.m, 1, 0, 0, 0, 0, zone)
  const startDow = zonedParts(first, zone).weekday
  const daysInMonth = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate()
  const cells = []
  for (let i = 0; i < startDow; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  const today = zonedParts(Date.now(), zone)
  const dayStart = (d) => fromZoned(view.y, view.m, d, 0, 0, 0, 0, zone)
  const inSel = (d) => {
    const s = dayStart(d)
    if (anchor != null) return s === anchor
    return from != null && to != null && s >= fromZoned(...ymd(from, zone), 0, 0, 0, 0, zone) && s <= to
  }
  const move = (delta) => setView((v) => ({ y: v.m + delta < 0 ? v.y - 1 : v.m + delta > 11 ? v.y + 1 : v.y, m: (v.m + delta + 12) % 12 }))

  return (
    <div className="animate-fade-in absolute top-0 right-full mr-1 w-[262px] rounded-md border border-weak bg-elevated p-3 shadow-[0_8px_24px_rgba(1,4,9,0.75)]" onMouseDown={(e) => e.stopPropagation()}>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => move(-1)} className="rounded p-1 text-text hover:bg-hover">
          <Icons.angleDoubleLeft size={16} />
        </button>
        <div className="text-[14px] font-medium text-strong-text">
          {MONTHS[view.m]} {view.y}
        </div>
        <button type="button" aria-label="Next month" onClick={() => move(1)} className="rounded p-1 text-text hover:bg-hover">
          <Icons.angleDoubleRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[12px]">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <div key={d} className="py-1 text-muted">
            {d}
          </div>
        ))}
        {cells.map((d, i) =>
          d == null ? (
            <div key={`e${i}`} />
          ) : (
            <button
              key={d}
              type="button"
              onClick={() => {
                const s = dayStart(d)
                if (anchor == null) setAnchor(s)
                else {
                  const a = Math.min(anchor, s)
                  const b = Math.max(anchor, s)
                  const bEnd = fromZoned(...ymd(b, zone).slice(0, 2), ymd(b, zone)[2] + 1, 0, 0, 0, 0, zone) - 1000
                  onPick(a, bEnd)
                  setAnchor(null)
                }
              }}
              className={cx(
                'mx-auto flex h-7 w-7 items-center justify-center rounded-full text-[13px] transition-colors',
                inSel(d) ? 'bg-[#3d71d9] text-white' : 'text-text hover:bg-hover',
                today.year === view.y && today.month === view.m && today.day === d && !inSel(d) && 'ring-1 ring-[#3d71d9]',
              )}
            >
              {d}
            </button>
          ),
        )}
      </div>
      <div className="mt-3 flex items-center justify-between text-[12px] text-muted">
        <span>{anchor == null ? 'Select a start date' : 'Now select an end date'}</span>
        <button type="button" onClick={onClose} className="rounded px-2 py-1 text-text hover:bg-hover">
          Close
        </button>
      </div>
    </div>
  )
}

function ymd(ts, zone) {
  const p = zonedParts(ts, zone)
  return [p.year, p.month, p.day]
}

// ---------------------------------------------------------------------------
function TimeInput({ label, value, onChange, error, onCalendar, onEnter, inputRef }) {
  return (
    <div className="mb-[16px]">
      <label className="mb-[5px] block text-[12px] leading-[16px] font-semibold text-text">{label}</label>
      <div className={cx('flex h-[26px] w-[210px] overflow-hidden rounded-md border bg-panel transition-colors focus-within:border-[#b6632a]', error ? 'border-[#e73f54]' : 'border-weak')}>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onEnter()}
          className="min-w-0 flex-1 bg-transparent px-[8px] text-[14px] text-text outline-none"
          aria-label={label}
          spellCheck={false}
        />
        <Tooltip content="Open calendar">
          <button type="button" aria-label={`${label} calendar`} onClick={onCalendar} className="flex w-[27px] items-center justify-center border-l border-weak text-text hover:bg-hover">
            <Icons.calendar size={15} />
          </button>
        </Tooltip>
      </div>
      {error && <div className="mt-1 text-[12px] text-[#ff7389]">{error}</div>}
    </div>
  )
}

function TimePickerContent({ raw, onApply, onClose }) {
  const { timeZone, setTimeZone, fiscalYearStartMonth, setFiscalYearStartMonth, recentRanges, addRecentRange, notify } = useAppState()
  const [from, setFrom] = useState(displayTimeInput(raw.from, timeZone))
  const [to, setTo] = useState(displayTimeInput(raw.to, timeZone))
  const [errors, setErrors] = useState({})
  const [search, setSearch] = useState('')
  const [calendar, setCalendar] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const tzInfo = timeZoneInfo(timeZone)
  const selectedQuick = findQuickRange(raw)
  const listRef = useRef(null)

  useEffect(() => {
    // keep the selected quick range in view
    const el = listRef.current?.querySelector('[data-selected="true"]')
    const ul = listRef.current
    if (el && ul) {
      const top = el.getBoundingClientRect().top - ul.getBoundingClientRect().top
      if (top < 0 || top + el.offsetHeight > ul.clientHeight) ul.scrollTop = Math.max(0, ul.scrollTop + top - 132)
    }
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return QUICK_RANGES
    return QUICK_RANGES.filter((r) => r.display.toLowerCase().includes(q) || r.from.toLowerCase().includes(q))
  }, [search])

  const apply = () => {
    const e = { from: validate(from, timeZone, false), to: validate(to, timeZone, true) }
    if (!e.from && !e.to) {
      const nf = parseDateMath(from, Date.now(), false, timeZone)
      const nt = parseDateMath(to, Date.now(), true, timeZone)
      if (nf >= nt) e.from = "'From' can't be after 'To'"
    }
    setErrors(e)
    if (e.from || e.to) return
    const next = { from: normalize(from, timeZone, false), to: normalize(to, timeZone, true) }
    if (!isRelative(next.from) || !isRelative(next.to)) addRecentRange(next)
    onApply(next)
  }

  const copy = async () => {
    const ok = await copyText(JSON.stringify({ from: normalize(from, timeZone, false), to: normalize(to, timeZone, true) }))
    notify(ok ? 'Time range copied to clipboard' : 'Unable to copy time range', ok ? 'success' : 'error')
  }
  const paste = async () => {
    try {
      const txt = await navigator.clipboard.readText()
      const obj = JSON.parse(txt)
      if (!obj.from || !obj.to) throw new Error('bad')
      setFrom(displayTimeInput(obj.from, timeZone))
      setTo(displayTimeInput(obj.to, timeZone))
      notify('Time range pasted from clipboard')
    } catch {
      notify('Unable to paste time range', 'error', 'The clipboard does not contain a valid time range.')
    }
  }

  return (
    <div className="flex w-[544px] max-w-[calc(100vw-24px)] flex-col" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="relative flex h-[383px]">
        {calendar && (
          <Calendar
            tz={timeZone}
            from={parseDateMath(from, Date.now(), false, timeZone)}
            to={parseDateMath(to, Date.now(), true, timeZone)}
            onPick={(a, b) => {
              setFrom(formatTime(a, timeZone))
              setTo(formatTime(b, timeZone))
              setCalendar(false)
            }}
            onClose={() => setCalendar(false)}
          />
        )}
        {/* left: absolute form */}
        <div className="scrollbar-thin w-[322px] shrink-0 overflow-y-auto border-r border-weak pt-[7px] pr-2 pl-[12px]">
          <h3 className="mb-[9px] text-[14px] leading-[20px] font-medium text-text">Absolute time range</h3>
          <TimeInput label="From" value={from} onChange={setFrom} error={errors.from} onCalendar={() => setCalendar((c) => !c)} onEnter={apply} />
          <TimeInput label="To" value={to} onChange={setTo} error={errors.to} onCalendar={() => setCalendar((c) => !c)} onEnter={apply} />
          <div className="mt-[9px] flex items-center gap-[6px]">
            <Tooltip content="Copy time range to clipboard">
              <button type="button" aria-label="Copy time range" onClick={copy} className="flex h-[28px] w-[26px] items-center justify-center rounded-md border border-weak bg-panel text-text hover:bg-hover">
                <Icons.copy size={14} />
              </button>
            </Tooltip>
            <Tooltip content="Paste time range">
              <button type="button" aria-label="Paste time range" onClick={paste} className="flex h-[28px] w-[26px] items-center justify-center rounded-md border border-weak bg-panel text-text hover:bg-hover">
                <Icons.paste size={14} />
              </button>
            </Tooltip>
            <button type="button" onClick={apply} className="h-[28px] rounded-md bg-[#ccd1d8] px-[12px] text-[14px] font-medium text-[#111217] transition-colors hover:bg-[#dde1e6]">
              Apply time range
            </button>
          </div>
          {recentRanges.length > 0 ? (
            <div className="mt-[26px] pb-3">
              <h4 className="mb-1 text-[14px] font-medium text-text">Recently used absolute ranges</h4>
              {recentRanges.map((r) => (
                <button
                  key={`${r.from}-${r.to}`}
                  type="button"
                  onClick={() => onApply(r)}
                  className="block w-full rounded px-2 py-[7px] text-left text-[14px] text-text hover:bg-hover"
                >
                  {describeRange(r, timeZone)}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-[32px] pr-[18px] pb-4 pl-[12px] text-[13px] leading-[22px] text-text">
              It looks like you haven&apos;t used this time picker before. As soon as you enter some time intervals, recently used intervals will appear here.
              <br />
              <a href="https://grafana.com/docs/grafana/latest/dashboards/use-dashboards/#set-dashboard-time-range" target="_blank" rel="noreferrer" className="text-link underline">
                Read the documentation
              </a>
              <Icons.external size={12} className="mx-1 inline text-link" />
              to find out more about how to enter custom time ranges.
            </div>
          )}
        </div>
        {/* right: quick ranges */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="px-[10px] pt-[6px] pb-[7px]">
            <div className="flex h-[33px] items-center gap-2 rounded-md border border-medium bg-panel px-[9px] focus-within:border-[#b6632a] focus-within:shadow-[0_0_0_1px_#b6632a]">
              <Icons.search size={15} className="text-text" />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search quick ranges"
                aria-label="Search quick ranges"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-text outline-none placeholder:text-text"
              />
            </div>
          </div>
          <ul ref={listRef} className="scrollbar-thin min-h-0 flex-1 overflow-y-auto pr-[8px] pl-[9px]" role="listbox" aria-label="Quick ranges">
            {filtered.length === 0 && <li className="px-2 py-2 text-[14px] text-muted">No matching ranges</li>}
            {filtered.map((r) => {
              const sel = selectedQuick && selectedQuick.display === r.display
              return (
                <li key={r.display} data-selected={sel ? 'true' : undefined}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={sel}
                    onClick={() => onApply({ from: r.from, to: r.to })}
                    className={cx('relative flex h-[38px] w-full items-center rounded-md pl-[9px] text-left text-[14px] text-text transition-colors', sel ? 'bg-hover' : 'hover:bg-hover/60')}
                  >
                    {sel && <span className="accent-bar absolute top-0 bottom-0 left-0 w-[4px] rounded-l-md" />}
                    {r.display}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      {showSettings && (
        <div className="grid grid-cols-2 gap-3 border-t border-weak px-[13px] py-3">
          <div>
            <div className="mb-1 text-[13px] font-medium text-text">Time zone</div>
            <Select value={timeZone} onChange={setTimeZone} options={TIME_ZONES} searchable />
          </div>
          <div>
            <div className="mb-1 text-[13px] font-medium text-text">Fiscal year start month</div>
            <Select value={fiscalYearStartMonth} onChange={setFiscalYearStartMonth} options={MONTHS.map((m, i) => ({ value: i, label: m }))} />
          </div>
        </div>
      )}
      <div className="flex h-[46px] items-center justify-between border-t border-weak pr-[10px] pl-[13px]">
        <div className="flex items-baseline gap-[8px]">
          <span className="text-[14px] font-medium text-text">{tzInfo.label}</span>
          <span className="text-[12px] text-muted">{tzInfo.abbr}</span>
        </div>
        <div className="flex items-center gap-[22px]">
          <span className="text-[13px] text-text">{tzInfo.offset}</span>
          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            className="flex h-[26px] items-center gap-2 rounded-md border border-weak bg-panel px-[10px] text-[12px] font-semibold text-strong-text hover:bg-hover"
          >
            <Icons.chevronDown size={14} className={cx('transition-transform', showSettings && 'rotate-180')} />
            {showSettings ? 'Hide time settings' : 'Change time settings'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TimeRangePicker({ tr }) {
  const { timeZone } = useAppState()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close, open)
  const label = describeRange(tr.raw, timeZone)
  const tzInfo = timeZoneInfo(timeZone)

  const shift = (dir) => tr.setRaw(shiftRange(tr.range, dir))

  return (
    <div ref={ref} className="relative">
      <ToolbarGroup>
        <Tooltip content="Move time range backwards">
          <ToolbarButton icon="angleDoubleLeft" aria-label="Move time range backwards" onClick={() => shift(-1)} className="px-[9px]" />
        </Tooltip>
        <Tooltip
          content={
            <div className="text-center">
              <div>{formatTime(tr.range.from, timeZone)}</div>
              <div className="text-muted">to</div>
              <div>{formatTime(tr.range.to, timeZone)}</div>
              <div className="mt-1 text-[12px] text-muted">
                {tzInfo.abbr} {tzInfo.offset}
              </div>
            </div>
          }
        >
          <ToolbarButton
            icon="clock"
            aria-label={`Time range selected: ${label}`}
            aria-expanded={open}
            active={open}
            onClick={() => setOpen((o) => !o)}
            className="pr-[10px] pl-[10px]"
          >
            <span className="max-w-[320px] truncate">{label}</span>
            <Icons.chevronDown size={14} className={cx('transition-transform', open && 'rotate-180')} />
          </ToolbarButton>
        </Tooltip>
        <Tooltip content="Move time range forwards">
          <ToolbarButton icon="angleDoubleRight" aria-label="Move time range forwards" onClick={() => shift(1)} className="px-[9px]" />
        </Tooltip>
        <Tooltip content="Zoom out time range">
          <ToolbarButton icon="zoomOut" aria-label="Zoom out time range" onClick={() => tr.setRaw(zoomOutRange(tr.range))} className="px-[9px]" />
        </Tooltip>
      </ToolbarGroup>
      {open && (
        <div className="animate-fade-in absolute top-full right-0 z-[60] mt-[1px] rounded-md border border-weak bg-elevated shadow-[0_8px_24px_rgba(1,4,9,0.75)]">
          <TimePickerContent
            raw={tr.raw}
            onClose={close}
            onApply={(r) => {
              tr.setRaw(r)
              setOpen(false)
            }}
          />
        </div>
      )}
    </div>
  )
}
