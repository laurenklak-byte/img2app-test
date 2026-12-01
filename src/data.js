// Deterministic mock data generators. Values are seeded per time bucket, so
// changing/shifting the time range produces consistent, realistic series.
import { HOUR } from './time.js'

function rnd(seed, idx) {
  let t = (Math.imul(seed, 374761393) + Math.imul(idx, 668265263)) | 0
  t = Math.imul(t ^ (t >>> 13), 1274126177)
  t = Math.imul(t ^ (t >>> 16), 2246822519)
  t ^= t >>> 15
  return (t >>> 0) / 4294967296
}
export const hashStr = (s) => [...s].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7)

const STEPS = [10, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600, 43200, 86400].map((s) => s * 1e3)
const stepFor = (from, to) => STEPS.find((s) => (to - from) / s <= 170) || STEPS[STEPS.length - 1]

const season = (t) => {
  const h = new Date(t).getHours() + new Date(t).getMinutes() / 60
  return 0.85 + 0.3 * Math.sin(((h - 9) / 24) * 2 * Math.PI)
}

/** gen(seed, rateFn) -> series of {t, v} where v is a "per hour" rate. */
function makeSeries(seed, from, to, fn) {
  const step = stepFor(from, to)
  const pts = []
  for (let t = Math.floor(from / step) * step, i = 0; t <= to; t += step, i++) {
    const idx = Math.round(t / step)
    pts.push({ t, v: Math.max(0, fn(rnd(seed, idx * 3), rnd(seed, idx * 3 + 1), rnd(seed, idx * 3 + 2), t)) })
  }
  return { pts, step }
}
const total = ({ pts, step }) => pts.reduce((a, p) => a + (p.v * step) / HOUR, 0)
const spiky = (mean, cap) => (u) => Math.min(cap, mean * -Math.log(1 - u * 0.999))
const noisy = (mean, amp) => (u, u2, u3, t) => mean * season(t) * (1 - amp + 2 * amp * u) * (u3 > 0.985 ? 1.15 : 1)
const ratioSeries = (a, b) => ({
  step: a.step,
  pts: a.pts.map((p, i) => ({ t: p.t, v: (100 * p.v) / Math.max(1e-9, p.v + b.pts[i].v) })),
})

const C = { green: '#73bf69', red: '#f2495c', yellow: '#fade2a', blue: '#5794f2', orange: '#ff9830' }

export function buildBankingDashboard(from, to) {
  const money = makeSeries(1, from, to, spiky(43500, 250000))
  const settled = makeSeries(2, from, to, (u, u2, u3, t) => 62 * season(t) * (0.55 + 0.9 * u) * (u3 > 0.98 ? 2.2 : 1))
  const insuff = makeSeries(3, from, to, (u, u2, u3, t) => 42 * season(t) * (0.4 + 1.2 * u2) * (u3 > 0.985 ? 2.4 : 1))
  const loans = makeSeries(4, from, to, spiky(52000, 240000))
  const approved = makeSeries(5, from, to, noisy(11, 0.7))
  const declined = makeSeries(6, from, to, noisy(13, 0.7))
  const fraud = makeSeries(7, from, to, () => 0)
  const logins = makeSeries(8, from, to, noisy(500, 0.12))
  const chats = makeSeries(9, from, to, (u, u2, u3, t) => 32 * season(t) * (0.2 + 1.6 * u))
  const tickets = makeSeries(10, from, to, (u, u2, u3, t) => 10.5 * season(t) * (0.1 + 1.8 * u))
  const successRate = ratioSeries(settled, insuff)
  const approval = ratioSeries(approved, declined)
  const rate = (a, b) => (100 * total(a)) / Math.max(1e-9, total(a) + total(b))

  const stats = [
    { title: 'Money Moved', value: total(money), format: 'money', color: 'green', spark: money },
    { title: 'Success Rate', value: rate(settled, insuff), format: 'pct', color: 'red', spark: successRate, min: 0 },
    { title: 'Loans Disbursed', value: total(loans), format: 'money', color: 'blue', spark: loans },
    { title: 'Approval Rate', value: rate(approved, declined), format: 'pct', color: 'green-light', spark: approval, min: 0 },
    { title: 'Fraud Detected', value: total(fraud), format: 'num', color: 'green' },
    { title: 'Logins', value: total(logins), format: 'num', color: 'purple', spark: logins },
    { title: 'Chats', value: total(chats), format: 'num', color: 'purple', spark: chats },
    { title: 'Tickets', value: total(tickets), format: 'num', color: 'blue', spark: tickets },
  ]
  const charts = [
    {
      title: 'Money Moved ($/h)', kind: 'line', yFmt: 'money',
      series: [{ name: 'Money moved', color: C.green, points: money.pts }],
    },
    {
      title: 'Transfers by Result', kind: 'bars', stacked: true, unit: 'per hour', legend: 'list',
      series: [
        { name: 'insufficient_funds', color: C.red, points: insuff.pts },
        { name: 'settled', color: C.green, points: settled.pts },
      ],
    },
    {
      title: 'Customer Activity', kind: 'line', unit: 'per hour', legend: 'table', area: true,
      series: [
        { name: 'Logins', color: C.green, points: logins.pts },
        { name: 'Chats', color: C.yellow, points: chats.pts },
        { name: 'Support tickets', color: C.blue, points: tickets.pts },
      ],
    },
  ]
  return { stats, charts }
}

/** Generic dashboard for the other (non-banking) list entries. */
export function buildGenericDashboard(slug, from, to) {
  const s = Math.abs(hashStr(slug)) % 1000
  const req = makeSeries(s + 1, from, to, noisy(1800, 0.2))
  const err = makeSeries(s + 2, from, to, (u, u2, u3, t) => 22 * season(t) * (0.2 + 1.6 * u))
  const lat = makeSeries(s + 3, from, to, (u, u2, u3, t) => 180 + 120 * u + (u3 > 0.97 ? 300 : 0))
  const ok = makeSeries(s + 4, from, to, noisy(1700, 0.15))
  const stats = [
    { title: 'Requests', value: total(req), format: 'num', color: 'blue', spark: req },
    { title: 'Errors', value: total(err), format: 'num', color: 'red', spark: err },
    { title: 'Availability', value: 100 - (100 * total(err)) / Math.max(1, total(req)), format: 'pct', color: 'green', spark: ratioSeries(ok, err), min: 0 },
    { title: 'Avg Latency', value: lat.pts.reduce((a, p) => a + p.v, 0) / lat.pts.length, format: 'ms', color: 'purple', spark: lat },
  ]
  const charts = [
    { title: 'Request Rate', kind: 'line', unit: 'per hour', legend: 'table', area: true, series: [{ name: 'Requests', color: C.blue, points: req.pts }, { name: 'Healthy', color: C.green, points: ok.pts }] },
    { title: 'Errors', kind: 'bars', unit: 'per hour', legend: 'list', series: [{ name: 'errors', color: C.red, points: err.pts }] },
    { title: 'Latency (ms)', kind: 'line', yFmt: 'num', series: [{ name: 'Latency', color: C.yellow, points: lat.pts }] },
  ]
  return { stats, charts }
}

/** Format a stat value into {num, suffix}, e.g. 262000 -> {$262, k}. */
export function formatStat(v, format) {
  if (format === 'pct') return { num: v.toFixed(1), suffix: '%' }
  if (format === 'ms') return { num: Math.round(v).toString(), suffix: ' ms' }
  const prefix = format === 'money' ? '$' : ''
  const units = [[1e9, 'B'], [1e6, 'M'], [1e3, 'k']]
  for (const [d, u] of units) {
    if (Math.abs(v) >= d) {
      const n = v / d
      const txt = n >= 100 ? Math.round(n) : Math.round(n * 10) / 10
      return { num: prefix + String(Math.round(n) === txt || n < 1.05 ? Math.round(n) : txt), suffix: u }
    }
  }
  return { num: prefix + Math.round(v), suffix: '' }
}
