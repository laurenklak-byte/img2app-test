// Time range utilities: relative expressions (now-6h), absolute dates, formatting.
export const HOUR = 3600e3
export const DAY = 24 * HOUR
const UNIT = { s: 1e3, m: 60e3, h: HOUR, d: DAY, w: 7 * DAY, M: 30 * DAY, y: 365 * DAY }

export const QUICK_RANGES = [
  ['Last 5 minutes', 'now-5m'],
  ['Last 15 minutes', 'now-15m'],
  ['Last 30 minutes', 'now-30m'],
  ['Last 1 hour', 'now-1h'],
  ['Last 3 hours', 'now-3h'],
  ['Last 6 hours', 'now-6h'],
  ['Last 12 hours', 'now-12h'],
  ['Last 24 hours', 'now-24h'],
  ['Last 2 days', 'now-2d'],
  ['Last 7 days', 'now-7d'],
  ['Last 30 days', 'now-30d'],
  ['Last 90 days', 'now-90d'],
  ['Last 6 months', 'now-6M'],
  ['Last 1 year', 'now-1y'],
].map(([label, from]) => ({ label, from, to: 'now' }))

export const REFRESH_OPTIONS = [
  ['Off', 0],
  ['5s', 5e3],
  ['10s', 10e3],
  ['30s', 30e3],
  ['1m', 60e3],
  ['5m', 300e3],
  ['15m', 900e3],
]

const startOf = (ms, u) => {
  const d = new Date(ms)
  if (u === 'd') d.setHours(0, 0, 0, 0)
  else if (u === 'w') { d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()) }
  else if (u === 'M') { d.setHours(0, 0, 0, 0); d.setDate(1) }
  else if (u === 'y') { d.setHours(0, 0, 0, 0); d.setMonth(0, 1) }
  return d.getTime()
}

/** Parse "now", "now-6h", "now/d", or an absolute local date. Returns ms or null. */
export function parseTime(str, now, isTo = false) {
  const s = String(str).trim()
  const m = s.match(/^now(?:([+-])(\d+)([smhdwMy]))?(?:\/([dwMy]))?$/)
  if (m) {
    let t = now
    if (m[1]) t += (m[1] === '-' ? -1 : 1) * Number(m[2]) * UNIT[m[3]]
    if (m[4]) {
      t = startOf(t, m[4])
      if (isTo) t = startOf(t + UNIT[m[4]] * 1.5, m[4]) - 1
    }
    return t
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    const t = Date.parse(s.replace(' ', 'T'))
    return Number.isNaN(t) ? null : t
  }
  return null
}

const p2 = (n) => String(n).padStart(2, '0')
export const fmtAbs = (ms) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`
}
export const fmtHM = (ms) => {
  const d = new Date(ms)
  return `${p2(d.getHours())}:${p2(d.getMinutes())}`
}
export const fmtMD = (ms) => {
  const d = new Date(ms)
  return `${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
}

export function rangeLabel(range) {
  const q = QUICK_RANGES.find((r) => r.from === range.from && r.to === range.to)
  return q ? q.label : `${range.from} to ${range.to}`
}

export function tzInfo() {
  const d = new Date()
  const off = -d.getTimezoneOffset()
  const sign = off >= 0 ? '+' : '-'
  const abs = Math.abs(off)
  const name = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' })
    .formatToParts(d)
    .find((p) => p.type === 'timeZoneName')?.value
  return { name: name || 'Local', offset: `UTC${sign}${p2(Math.floor(abs / 60))}:${p2(abs % 60)}` }
}

/** Choose "nice" axis ticks (aligned to local time) for [from, to]. */
export function timeTicks(from, to, target = 7) {
  const steps = [1, 5, 10, 15, 30, 60, 120, 180, 240, 360, 720, 1440, 2880, 10080].map((m) => m * 60e3)
  const step = steps.find((s) => (to - from) / s <= target) || steps[steps.length - 1]
  const off = new Date(from).getTimezoneOffset() * 60e3
  const ticks = []
  for (let t = Math.ceil((from - off) / step) * step + off; t <= to; t += step) ticks.push(t)
  return { ticks, step, fmt: step >= DAY ? fmtMD : fmtHM }
}
