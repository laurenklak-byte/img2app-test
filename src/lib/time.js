// Time range engine: date math ("now-6h", "now/d", "now-1M/fQ"), absolute
// dates, time-zone aware formatting, quick ranges and axis tick generation.

export const SECOND = 1000
export const MINUTE = 60 * SECOND
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR
export const WEEK = 7 * DAY

const UNIT_MS = { s: SECOND, m: MINUTE, h: HOUR, d: DAY, w: WEEK }
const UNIT_NAMES = {
  s: ['second', 'seconds'],
  m: ['minute', 'minutes'],
  h: ['hour', 'hours'],
  d: ['day', 'days'],
  w: ['week', 'weeks'],
  M: ['month', 'months'],
  y: ['year', 'years'],
  Q: ['quarter', 'quarters'],
}

export const QUICK_RANGES = [
  { from: 'now-5m', to: 'now', display: 'Last 5 minutes' },
  { from: 'now-15m', to: 'now', display: 'Last 15 minutes' },
  { from: 'now-30m', to: 'now', display: 'Last 30 minutes' },
  { from: 'now-1h', to: 'now', display: 'Last 1 hour' },
  { from: 'now-3h', to: 'now', display: 'Last 3 hours' },
  { from: 'now-6h', to: 'now', display: 'Last 6 hours' },
  { from: 'now-12h', to: 'now', display: 'Last 12 hours' },
  { from: 'now-24h', to: 'now', display: 'Last 24 hours' },
  { from: 'now-2d', to: 'now', display: 'Last 2 days' },
  { from: 'now-7d', to: 'now', display: 'Last 7 days' },
  { from: 'now-30d', to: 'now', display: 'Last 30 days' },
  { from: 'now-90d', to: 'now', display: 'Last 90 days' },
  { from: 'now-6M', to: 'now', display: 'Last 6 months' },
  { from: 'now-1y', to: 'now', display: 'Last 1 year' },
  { from: 'now-2y', to: 'now', display: 'Last 2 years' },
  { from: 'now-5y', to: 'now', display: 'Last 5 years' },
  { from: 'now-1d/d', to: 'now-1d/d', display: 'Yesterday' },
  { from: 'now-2d/d', to: 'now-2d/d', display: 'Day before yesterday' },
  { from: 'now-7d/d', to: 'now-7d/d', display: 'This day last week' },
  { from: 'now-1w/w', to: 'now-1w/w', display: 'Previous week' },
  { from: 'now-1M/M', to: 'now-1M/M', display: 'Previous month' },
  { from: 'now-1Q/fQ', to: 'now-1Q/fQ', display: 'Previous fiscal quarter' },
  { from: 'now-1y/y', to: 'now-1y/y', display: 'Previous year' },
  { from: 'now-1y/fy', to: 'now-1y/fy', display: 'Previous fiscal year' },
  { from: 'now/d', to: 'now/d', display: 'Today' },
  { from: 'now/d', to: 'now', display: 'Today so far' },
  { from: 'now/w', to: 'now/w', display: 'This week' },
  { from: 'now/w', to: 'now', display: 'This week so far' },
  { from: 'now/M', to: 'now/M', display: 'This month' },
  { from: 'now/M', to: 'now', display: 'This month so far' },
  { from: 'now/y', to: 'now/y', display: 'This year' },
  { from: 'now/y', to: 'now', display: 'This year so far' },
  { from: 'now/fQ', to: 'now', display: 'This fiscal quarter so far' },
  { from: 'now/fQ', to: 'now/fQ', display: 'This fiscal quarter' },
  { from: 'now/fy', to: 'now', display: 'This fiscal year so far' },
  { from: 'now/fy', to: 'now/fy', display: 'This fiscal year' },
]

// ---------------------------------------------------------------------------
// Time zones

export function browserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

/** Resolves a time zone setting ('browser' | 'utc' | IANA name) to an IANA name. */
export function resolveTz(tz) {
  if (!tz || tz === 'browser') return browserTimeZone()
  if (tz === 'utc') return 'UTC'
  return tz
}

const partsCache = new Map()
function partsFormatter(tz) {
  let f = partsCache.get(tz)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'short',
    })
    partsCache.set(tz, f)
  }
  return f
}

const WEEKDAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

/** Calendar fields of a timestamp in a time zone. month is 0-based. */
export function zonedParts(ts, tz) {
  const out = {}
  for (const p of partsFormatter(tz).formatToParts(new Date(ts))) {
    if (p.type === 'weekday') out.weekday = WEEKDAYS[p.value]
    else if (p.type !== 'literal') out[p.type] = parseInt(p.value, 10)
  }
  return {
    year: out.year,
    month: out.month - 1,
    day: out.day,
    hour: out.hour === 24 ? 0 : out.hour,
    minute: out.minute,
    second: out.second,
    ms: ((ts % 1000) + 1000) % 1000,
    weekday: out.weekday,
  }
}

/** Offset (ms) of the zone from UTC at a given instant: local = utc + offset. */
export function tzOffset(ts, tz) {
  if (tz === 'UTC') return 0
  const p = zonedParts(ts, tz)
  const asUtc = Date.UTC(p.year, p.month, p.day, p.hour, p.minute, p.second)
  return asUtc - (ts - p.ms)
}

/** Builds a timestamp from calendar fields expressed in a time zone. */
export function fromZoned(year, month, day, hour = 0, minute = 0, second = 0, ms = 0, tz = 'UTC') {
  const guess = Date.UTC(year, month, day, hour, minute, second, ms)
  if (tz === 'UTC') return guess
  const off1 = tzOffset(guess, tz)
  let ts = guess - off1
  const off2 = tzOffset(ts, tz)
  if (off2 !== off1) ts = guess - off2
  return ts
}

export function timeZoneInfo(tzSetting, at = Date.now()) {
  const tz = resolveTz(tzSetting)
  let abbr = tz
  try {
    const part = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' })
      .formatToParts(new Date(at))
      .find((p) => p.type === 'timeZoneName')
    if (part) abbr = part.value
  } catch {
    /* ignore */
  }
  const offMin = Math.round(tzOffset(at, tz) / MINUTE)
  const sign = offMin < 0 ? '-' : '+'
  const abs = Math.abs(offMin)
  const offset = `UTC${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
  let label
  if (tzSetting === 'browser' || !tzSetting) label = 'Browser Time'
  else if (tz === 'UTC') label = 'Coordinated Universal Time'
  else label = tz.split('/').pop().replace(/_/g, ' ')
  if (abbr === 'UTC' && tzSetting !== 'browser') abbr = 'UTC'
  return { tz, abbr, offset, label }
}

// ---------------------------------------------------------------------------
// Formatting

function pad(n, len = 2) {
  return String(n).padStart(len, '0')
}

/** Tiny formatter supporting YYYY MM DD HH mm ss SSS tokens. */
export function formatTime(ts, tz, pattern = 'YYYY-MM-DD HH:mm:ss') {
  const p = zonedParts(ts, resolveTz(tz))
  return pattern.replace(/YYYY|MM|DD|HH|mm|ss|SSS/g, (tok) => {
    switch (tok) {
      case 'YYYY':
        return String(p.year)
      case 'MM':
        return pad(p.month + 1)
      case 'DD':
        return pad(p.day)
      case 'HH':
        return pad(p.hour)
      case 'mm':
        return pad(p.minute)
      case 'ss':
        return pad(p.second)
      case 'SSS':
        return pad(p.ms, 3)
      default:
        return tok
    }
  })
}

export function formatDuration(ms) {
  const units = [
    ['y', 365 * DAY],
    ['M', 30 * DAY],
    ['w', WEEK],
    ['d', DAY],
    ['h', HOUR],
    ['m', MINUTE],
    ['s', SECOND],
  ]
  for (const [u, size] of units) {
    if (ms >= size && ms % size === 0) return `${ms / size}${u}`
  }
  for (const [u, size] of units) {
    if (ms >= size) return `${Math.round(ms / size)}${u}`
  }
  return `${ms}ms`
}

// ---------------------------------------------------------------------------
// Date math

const ABSOLUTE_RE = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/

export function isRelative(text) {
  return typeof text === 'string' && text.trim().startsWith('now')
}

/**
 * Parses a time expression into epoch ms.
 * @param {string} text  e.g. "now-6h", "now/d", "2026-12-01 03:00:00", "1764556800000"
 * @param {number} now   reference "now"
 * @param {boolean} roundUp  round to the end of the unit (used for `to`)
 */
export function parseDateMath(text, now, roundUp = false, tzSetting = 'browser', fiscalYearStartMonth = 0) {
  if (text == null) return null
  const tz = resolveTz(tzSetting)
  const str = String(text).trim()
  if (!str) return null

  if (/^\d{9,}$/.test(str)) return parseInt(str, 10)

  const abs = str.match(ABSOLUTE_RE)
  if (abs) {
    const [, y, mo, d, h, mi, s] = abs
    const month = parseInt(mo, 10) - 1
    const day = parseInt(d, 10)
    if (month < 0 || month > 11 || day < 1 || day > 31) return null
    const hasTime = h !== undefined
    if (hasTime && (parseInt(h, 10) > 23 || parseInt(mi, 10) > 59 || (s && parseInt(s, 10) > 59))) return null
    let ts = fromZoned(parseInt(y, 10), month, day, hasTime ? parseInt(h, 10) : 0, hasTime ? parseInt(mi, 10) : 0, s ? parseInt(s, 10) : 0, 0, tz)
    if (!hasTime && roundUp) ts = fromZoned(parseInt(y, 10), month, day + 1, 0, 0, 0, 0, tz) - 1
    return ts
  }

  if (!str.startsWith('now')) {
    if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
      const t = Date.parse(str)
      return Number.isNaN(t) ? null : t
    }
    return null
  }

  let ts = now
  let rest = str.slice(3)
  const opRe = /^(?:([+-])(\d+)([smhdwMyQ])|\/(f?[smhdwMyQ]))/
  while (rest.length) {
    const m = rest.match(opRe)
    if (!m) return null
    if (m[1]) {
      const n = parseInt(m[2], 10) * (m[1] === '-' ? -1 : 1)
      ts = addUnit(ts, n, m[3], tz)
    } else {
      ts = roundToUnit(ts, m[4], roundUp, tz, fiscalYearStartMonth)
      if (ts == null) return null
    }
    rest = rest.slice(m[0].length)
  }
  return ts
}

function addUnit(ts, n, unit, tz) {
  if (UNIT_MS[unit] && unit !== 'd' && unit !== 'w') return ts + n * UNIT_MS[unit]
  const p = zonedParts(ts, tz)
  let { year, month, day } = p
  if (unit === 'd') day += n
  else if (unit === 'w') day += 7 * n
  else if (unit === 'M') month += n
  else if (unit === 'Q') month += 3 * n
  else if (unit === 'y') year += n
  // clamp day to the target month's length (Jan 31 + 1M => Feb 28)
  if (unit === 'M' || unit === 'Q' || unit === 'y') {
    const dim = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
    if (day > dim) day = dim
  }
  return fromZoned(year, month, day, p.hour, p.minute, p.second, p.ms, tz)
}

function roundToUnit(ts, unit, roundUp, tz, fiscalStart) {
  const p = zonedParts(ts, tz)
  let start
  let next
  switch (unit) {
    case 's':
      start = ts - p.ms
      next = start + SECOND
      break
    case 'm':
      start = ts - p.ms - p.second * SECOND
      next = start + MINUTE
      break
    case 'h':
      start = fromZoned(p.year, p.month, p.day, p.hour, 0, 0, 0, tz)
      next = fromZoned(p.year, p.month, p.day, p.hour + 1, 0, 0, 0, tz)
      break
    case 'd':
      start = fromZoned(p.year, p.month, p.day, 0, 0, 0, 0, tz)
      next = fromZoned(p.year, p.month, p.day + 1, 0, 0, 0, 0, tz)
      break
    case 'w': {
      const d = p.day - p.weekday // weeks start on Sunday
      start = fromZoned(p.year, p.month, d, 0, 0, 0, 0, tz)
      next = fromZoned(p.year, p.month, d + 7, 0, 0, 0, 0, tz)
      break
    }
    case 'M':
      start = fromZoned(p.year, p.month, 1, 0, 0, 0, 0, tz)
      next = fromZoned(p.year, p.month + 1, 1, 0, 0, 0, 0, tz)
      break
    case 'Q': {
      const qm = Math.floor(p.month / 3) * 3
      start = fromZoned(p.year, qm, 1, 0, 0, 0, 0, tz)
      next = fromZoned(p.year, qm + 3, 1, 0, 0, 0, 0, tz)
      break
    }
    case 'y':
      start = fromZoned(p.year, 0, 1, 0, 0, 0, 0, tz)
      next = fromZoned(p.year + 1, 0, 1, 0, 0, 0, 0, tz)
      break
    case 'fQ': {
      const rel = (p.month - fiscalStart + 12) % 12
      const qStart = p.month - (rel % 3)
      start = fromZoned(p.year, qStart, 1, 0, 0, 0, 0, tz)
      next = fromZoned(p.year, qStart + 3, 1, 0, 0, 0, 0, tz)
      break
    }
    case 'fy': {
      const y = p.month >= fiscalStart ? p.year : p.year - 1
      start = fromZoned(y, fiscalStart, 1, 0, 0, 0, 0, tz)
      next = fromZoned(y + 1, fiscalStart, 1, 0, 0, 0, 0, tz)
      break
    }
    default:
      return null
  }
  return roundUp ? next - 1 : start
}

export function isValidTimeExpression(text, tz = 'browser') {
  return parseDateMath(text, Date.now(), false, tz) != null
}

/** Resolves a raw {from,to} range to absolute ms. */
export function resolveRange(raw, now, tz = 'browser', fiscalYearStartMonth = 0) {
  const from = parseDateMath(raw.from, now, false, tz, fiscalYearStartMonth)
  const to = parseDateMath(raw.to, now, true, tz, fiscalYearStartMonth)
  if (from == null || to == null || to <= from) {
    return { from: now - 6 * HOUR, to: now, raw }
  }
  return { from, to, raw }
}

export function findQuickRange(raw) {
  return QUICK_RANGES.find((q) => q.from === raw.from && q.to === raw.to)
}

/** Human description of a raw range, e.g. "Last 6 hours". */
export function describeRange(raw, tz = 'browser') {
  const quick = findQuickRange(raw)
  if (quick) return quick.display
  const rel = String(raw.from).match(/^now-(\d+)([smhdwMyQ])$/)
  if (rel && raw.to === 'now') {
    const n = parseInt(rel[1], 10)
    const [one, many] = UNIT_NAMES[rel[2]]
    return `Last ${n} ${n === 1 ? one : many}`
  }
  return `${displayTimeInput(raw.from, tz)} to ${displayTimeInput(raw.to, tz)}`
}

/** Value shown in the From/To inputs: relative expressions stay as typed, epochs are formatted. */
export function displayTimeInput(value, tz = 'browser') {
  const s = String(value)
  if (/^\d{9,}$/.test(s)) return formatTime(parseInt(s, 10), tz)
  return s
}

// ---------------------------------------------------------------------------
// Shifting & zooming (mirrors the dashboard toolbar buttons)

export function shiftRange(range, direction) {
  const span = range.to - range.from
  const delta = Math.floor(span / 2) * direction
  return { from: String(Math.round(range.from + delta)), to: String(Math.round(range.to + delta)) }
}

export function zoomOutRange(range, factor = 2) {
  const span = range.to - range.from
  const center = range.to - span / 2
  const newSpan = span * factor
  return { from: String(Math.round(center - newSpan / 2)), to: String(Math.round(center + newSpan / 2)) }
}

// ---------------------------------------------------------------------------
// Query interval & axis ticks

const NICE_INTERVALS = [
  SECOND,
  2 * SECOND,
  5 * SECOND,
  10 * SECOND,
  15 * SECOND,
  30 * SECOND,
  MINUTE,
  2 * MINUTE,
  5 * MINUTE,
  10 * MINUTE,
  15 * MINUTE,
  30 * MINUTE,
  HOUR,
  2 * HOUR,
  3 * HOUR,
  6 * HOUR,
  12 * HOUR,
  DAY,
  2 * DAY,
  WEEK,
  30 * DAY,
]

/** Picks a "nice" query interval so that the range yields at most maxDataPoints points. */
export function calculateInterval(rangeMs, maxDataPoints, minInterval = 15 * SECOND) {
  const raw = Math.max(minInterval, rangeMs / Math.max(1, maxDataPoints))
  for (const iv of NICE_INTERVALS) if (iv >= raw) return iv
  return Math.ceil(raw / DAY) * DAY
}

const TICK_STEPS = [
  [SECOND, 's'],
  [2 * SECOND, 's'],
  [5 * SECOND, 's'],
  [10 * SECOND, 's'],
  [15 * SECOND, 's'],
  [30 * SECOND, 's'],
  [MINUTE, 'm'],
  [2 * MINUTE, 'm'],
  [5 * MINUTE, 'm'],
  [10 * MINUTE, 'm'],
  [15 * MINUTE, 'm'],
  [30 * MINUTE, 'm'],
  [HOUR, 'h'],
  [2 * HOUR, 'h'],
  [3 * HOUR, 'h'],
  [4 * HOUR, 'h'],
  [6 * HOUR, 'h'],
  [12 * HOUR, 'h'],
  [DAY, 'd'],
  [2 * DAY, 'd'],
  [WEEK, 'd'],
  [14 * DAY, 'd'],
  [30 * DAY, 'M', 1],
  [91 * DAY, 'M', 3],
  [182 * DAY, 'M', 6],
  [365 * DAY, 'y', 1],
  [730 * DAY, 'y', 2],
  [1826 * DAY, 'y', 5],
]

/** Generates time axis ticks aligned to calendar boundaries in the time zone. */
export function timeTicks(from, to, widthPx, tzSetting = 'browser', minSpacing = 56) {
  const tz = resolveTz(tzSetting)
  const range = to - from
  if (range <= 0 || widthPx <= 0) return []
  // pick the smallest calendar step whose labels fit without overlapping
  let step = TICK_STEPS[TICK_STEPS.length - 1]
  for (const s of TICK_STEPS) {
    const spacing = Math.max(minSpacing, tickPattern(s[0], range).length * 6.8 + 14)
    if (range / s[0] <= Math.max(1, widthPx / spacing)) {
      step = s
      break
    }
  }
  const [size, kind, months] = step
  const ticks = []
  if (kind === 's' || kind === 'm' || kind === 'h') {
    const off = tzOffset(from, tz)
    let t = Math.ceil((from + off) / size) * size - off
    while (t <= to && ticks.length < 500) {
      ticks.push(t)
      t += size
    }
  } else if (kind === 'd') {
    const days = Math.round(size / DAY)
    const p = zonedParts(from, tz)
    let d = 0
    let t = fromZoned(p.year, p.month, p.day, 0, 0, 0, 0, tz)
    while (t <= to && ticks.length < 500) {
      if (t >= from) ticks.push(t)
      d += days
      t = fromZoned(p.year, p.month, p.day + d, 0, 0, 0, 0, tz)
    }
  } else if (kind === 'M') {
    const p = zonedParts(from, tz)
    let m = Math.ceil(p.month / months) * months
    let t = fromZoned(p.year, m, 1, 0, 0, 0, 0, tz)
    while (t <= to && ticks.length < 500) {
      if (t >= from) ticks.push(t)
      m += months
      t = fromZoned(p.year, m, 1, 0, 0, 0, 0, tz)
    }
  } else {
    const p = zonedParts(from, tz)
    let y = Math.ceil(p.year / months) * months
    let t = fromZoned(y, 0, 1, 0, 0, 0, 0, tz)
    while (t <= to && ticks.length < 500) {
      if (t >= from) ticks.push(t)
      y += months
      t = fromZoned(y, 0, 1, 0, 0, 0, 0, tz)
    }
  }
  const pattern = tickPattern(size, range)
  return ticks.map((t) => ({ ts: t, label: formatTime(t, tz, pattern) }))
}

function tickPattern(size, range) {
  if (size < MINUTE) return 'HH:mm:ss'
  if (size < DAY) return range > DAY + HOUR ? 'MM/DD HH:mm' : 'HH:mm'
  if (size < 30 * DAY) return 'MM/DD'
  if (size < 365 * DAY) return 'YYYY-MM'
  return 'YYYY'
}

/** Tooltip header format for a point at a given interval. */
export function tooltipTimeFormat(intervalMs) {
  return intervalMs < MINUTE ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD HH:mm:ss'
}
