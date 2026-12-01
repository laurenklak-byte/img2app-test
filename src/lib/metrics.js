// Mock metric registry + query engine.
//
// A metric is sampled on fixed "sub-buckets" aligned to the epoch, then
// averaged into the query step. Because every sample is a pure function of
// (metric, bucket), the same instant always yields the same value: data stays
// stable on refresh, new points simply appear at the right edge, and totals
// scale naturally with the selected time range.

import { hashString, rand3, gaussian, smoothNoise, poisson } from './random.js'
import { MINUTE, HOUR, calculateInterval } from './time.js'

// spec helpers ---------------------------------------------------------------
// gauge: continuous value. counter: Poisson events expressed as a per-hour rate.
const gauge = (base, o = {}) => ({ kind: 'gauge', base, ...o })
const counter = (perHour, o = {}) => ({ kind: 'counter', perHour, ...o })

export const METRICS = {
  // --- Banking ---------------------------------------------------------------
  bank_money_moved: {
    kind: 'custom',
    unit: 'currencyUSD',
    help: 'Dollar value of settled transfers per hour',
    fn: (r, t, seed) => {
      const s = smoothNoise(seed, t / (3.2 * MINUTE))
      const amp = 0.4 + 0.6 * smoothNoise(seed + 7, t / (23 * MINUTE))
      const burst = s > 0.58 ? Math.pow((s - 0.58) / 0.42, 0.85) * 265000 * amp : 0
      return 3000 + 30000 * r(1) * r(1) + burst * (0.8 + 0.2 * r(2))
    },
  },
  bank_transfers_settled: counter(44, { window: 3 * MINUTE, burst: 0.06, burstMul: 2.2, unit: 'short', help: 'Settled transfers per hour' }),
  bank_transfers_insufficient: counter(32, { window: 3 * MINUTE, burst: 0.04, burstMul: 1.8, unit: 'short', help: 'Transfers rejected for insufficient funds' }),
  bank_loans_disbursed: counter(4, { amountMin: 6000, amountMax: 20000, unit: 'currencyUSD', help: 'Loan principal disbursed per hour' }),
  bank_loan_approval_rate: gauge(45.4, { noise: 0.5, walk: 1.6, walkScale: 3 * HOUR, unit: 'percent' }),
  bank_fraud_detected: counter(0.0018, { unit: 'short', help: 'Transfers blocked by fraud rules' }),
  bank_logins: gauge(506, { noise: 22, walk: 14, dip: 0.012, dipDepth: 0.42, max: 590, unit: 'short' }),
  bank_chats: counter(32, { window: 12 * MINUTE, unit: 'short' }),
  bank_support_tickets: counter(10.6, { window: 3 * MINUTE, unit: 'short' }),
  bank_card_auth_latency: gauge(182, { noise: 14, walk: 30, spike: 0.02, spikeMin: 120, spikeMax: 420, unit: 'ms' }),
  bank_api_requests: gauge(1240, { noise: 60, diurnal: 0.35, walk: 120, unit: 'reqps' }),
  bank_api_errors: gauge(4.2, { noise: 1.4, spike: 0.03, spikeMin: 8, spikeMax: 30, min: 0, unit: 'reqps' }),
  bank_deposits: counter(3.2, { amountMin: 500, amountMax: 24000, unit: 'currencyUSD' }),
  bank_withdrawals: counter(2.6, { amountMin: 200, amountMax: 9000, unit: 'currencyUSD' }),
  bank_loan_applications: counter(3.4, { window: 10 * MINUTE, unit: 'short' }),
  bank_loan_approved: counter(1.55, { window: 10 * MINUTE, unit: 'short' }),
  bank_loan_rejected: counter(1.85, { window: 10 * MINUTE, unit: 'short' }),
  bank_fraud_score: gauge(0.12, { noise: 0.03, walk: 0.04, min: 0, max: 1, unit: 'none' }),
  bank_chargebacks: counter(0.8, { window: 30 * MINUTE, unit: 'short' }),
  bank_csat: gauge(4.42, { noise: 0.05, walk: 0.12, walkScale: 6 * HOUR, min: 1, max: 5 }),
  bank_first_response: gauge(94, { noise: 12, walk: 25, diurnal: 0.25, min: 5, unit: 's' }),
  bank_queue_depth: gauge(14, { noise: 3, walk: 6, diurnal: 0.4, min: 0, quant: 1 }),

  // --- Frontend observability ----------------------------------------------
  fe_lcp: gauge(2180, { noise: 140, walk: 260, spike: 0.02, spikeMin: 600, spikeMax: 1600, unit: 'ms' }),
  fe_inp: gauge(168, { noise: 18, walk: 30, unit: 'ms' }),
  fe_cls: gauge(0.072, { noise: 0.008, walk: 0.018, min: 0 }),
  fe_ttfb: gauge(412, { noise: 40, walk: 70, unit: 'ms' }),
  fe_sessions: gauge(1840, { noise: 70, diurnal: 0.32, walk: 140, unit: 'short' }),
  fe_js_errors: counter(46, { window: 5 * MINUTE, burst: 0.04, burstMul: 4, unit: 'short' }),
  fe_page_views: gauge(7400, { noise: 260, diurnal: 0.3, walk: 400, unit: 'short' }),

  // --- Kubernetes / infra ----------------------------------------------------
  k8s_cpu: gauge(61, { noise: 3, walk: 9, diurnal: 0.12, min: 0, max: 100, unit: 'percent' }),
  k8s_mem: gauge(72, { noise: 1.2, walk: 4, walkScale: 4 * HOUR, min: 0, max: 100, unit: 'percent' }),
  k8s_pods: gauge(214, { noise: 2, walk: 6, quant: 1, unit: 'short' }),
  k8s_restarts: counter(2.2, { window: 15 * MINUTE, unit: 'short' }),
  k8s_net_rx: gauge(48e6, { noise: 4e6, diurnal: 0.3, walk: 8e6, unit: 'Bps' }),
  k8s_net_tx: gauge(31e6, { noise: 3e6, diurnal: 0.3, walk: 6e6, unit: 'Bps' }),
  node_load1: gauge(3.4, { noise: 0.4, walk: 1.1, min: 0 }),
  node_disk_used: gauge(63.5, { noise: 0.1, walk: 0.6, walkScale: 12 * HOUR, unit: 'percent' }),

  // --- Databases -------------------------------------------------------------
  db_qps: gauge(3200, { noise: 140, diurnal: 0.3, walk: 300, unit: 'ops' }),
  db_slow_queries: counter(12, { window: 5 * MINUTE, unit: 'short' }),
  db_connections: gauge(148, { noise: 6, walk: 18, quant: 1, unit: 'short' }),
  db_replication_lag: gauge(0.42, { noise: 0.08, spike: 0.02, spikeMin: 0.8, spikeMax: 3.5, min: 0, unit: 's' }),
  db_cache_hit: gauge(97.8, { noise: 0.3, walk: 0.8, max: 100, unit: 'percent' }),

  // --- Load testing / synthetics -------------------------------------------
  k6_vus: gauge(240, { noise: 4, walk: 60, walkScale: 40 * MINUTE, quant: 1, min: 1, unit: 'short' }),
  k6_http_reqs: gauge(1850, { noise: 90, walk: 420, walkScale: 40 * MINUTE, unit: 'reqps' }),
  k6_p95: gauge(312, { noise: 25, walk: 60, spike: 0.02, spikeMin: 100, spikeMax: 500, unit: 'ms' }),
  k6_failed: gauge(0.9, { noise: 0.3, spike: 0.03, spikeMin: 1, spikeMax: 6, min: 0, unit: 'percent' }),
  sm_uptime: gauge(99.93, { noise: 0.04, dip: 0.004, dipDepth: 0.02, max: 100, unit: 'percent' }),
  sm_latency: gauge(238, { noise: 22, walk: 40, diurnal: 0.1, unit: 'ms' }),

  // --- Logs / traces ---------------------------------------------------------
  loki_lines: gauge(18200, { noise: 900, diurnal: 0.35, walk: 1500, unit: 'short' }),
  loki_errors: counter(140, { window: 5 * MINUTE, burst: 0.05, burstMul: 3, unit: 'short' }),
  tempo_spans: gauge(5400, { noise: 300, diurnal: 0.3, walk: 600, unit: 'short' }),
  tempo_latency: gauge(86, { noise: 9, walk: 18, spike: 0.02, spikeMin: 40, spikeMax: 220, unit: 'ms' }),

  // --- Misc ------------------------------------------------------------------
  cost_daily: gauge(1840, { noise: 30, walk: 120, walkScale: 12 * HOUR, unit: 'currencyUSD' }),
  weather_temp: gauge(11, { noise: 0.4, diurnal: 0.55, walk: 3, walkScale: 12 * HOUR, unit: 'celsius' }),
  ai_tokens: gauge(42000, { noise: 3000, diurnal: 0.4, walk: 6000, unit: 'short' }),
  ai_latency: gauge(1320, { noise: 120, walk: 260, unit: 'ms' }),
}

// Explicit seeds keep names stable even if keys are renamed.
const seeds = new Map()
function seedFor(name) {
  let s = seeds.get(name)
  if (s == null) {
    s = hashString(name)
    seeds.set(name, s)
  }
  return s
}

function hourOfDayUTC(t) {
  return (((t / HOUR) % 24) + 24) % 24
}

/** Value of the metric at sub-bucket `i` of size `sub` (ms). */
function sampleAt(name, spec, i, sub) {
  const seed = seedFor(name)
  const t = i * sub
  const r = (k) => rand3(seed, i, k)
  if (spec.kind === 'custom') return spec.fn(r, t, seed)

  if (spec.kind === 'gauge') {
    let v = spec.base
    if (spec.diurnal) v *= 1 + spec.diurnal * Math.cos((2 * Math.PI * (hourOfDayUTC(t) - (spec.peakHour ?? 16))) / 24)
    if (spec.walk) v += spec.walk * (smoothNoise(seed ^ 0x5bd1e995, t / (spec.walkScale ?? 45 * MINUTE)) * 2 - 1)
    if (spec.noise) v += spec.noise * gaussian(r(1), r(2))
    if (spec.spike && r(3) < spec.spike) v += spec.spikeMin + (spec.spikeMax - spec.spikeMin) * r(4)
    if (spec.dip && r(5) < spec.dip) v *= 1 - spec.dipDepth * (0.45 + 0.55 * r(6))
    if (spec.quant) v = Math.round(v / spec.quant) * spec.quant
    if (spec.min != null) v = Math.max(spec.min, v)
    if (spec.max != null) v = Math.min(spec.max, v)
    return v
  }

  // counter: number of events in a window of W hours, expressed per hour
  const W = Math.max(sub, spec.window ?? sub) / HOUR
  let rate = spec.perHour
  if (spec.burst && smoothNoise(seed ^ 0x1234567, t / (20 * MINUTE)) > 1 - spec.burst * 3 && r(8) < 0.5) rate *= spec.burstMul ?? 2
  const n = poisson(rate * W, r(1), r(2))
  if (spec.amountMin != null) {
    let total = 0
    for (let k = 0; k < Math.min(n, 64); k++) total += spec.amountMin + (spec.amountMax - spec.amountMin) * rand3(seed, i, 20 + k)
    if (n > 64) total *= n / 64
    return total / W
  }
  return n / W
}

/** Generates [times, values] for a metric between from and to at `step`. */
export function generateSeries(name, from, to, step, { point = false } = {}) {
  const spec = METRICS[name]
  if (!spec) return { times: [], values: [] }
  if (point) {
    // instant samples (like a PromQL rate over a fixed window): no averaging across the step
    const pspec = spec.kind === 'counter' ? { ...spec, window: Math.max(spec.window ?? 0, step + MINUTE) } : spec
    const start = Math.ceil(from / step) * step
    const times = []
    const values = []
    for (let t = start; t <= to; t += step) {
      times.push(t)
      values.push(sampleAt(name, pspec, Math.round(t / MINUTE), MINUTE))
    }
    return { times, values }
  }
  const n = Math.max(1, Math.min(12, Math.round(step / MINUTE)))
  const sub = step / n
  const start = Math.ceil(from / step) * step
  const times = []
  const values = []
  for (let t = start; t <= to; t += step) {
    let acc = 0
    const base = Math.round(t / sub)
    for (let k = 0; k < n; k++) acc += sampleAt(name, spec, base + k, sub)
    times.push(t)
    values.push(acc / n)
  }
  return { times, values }
}

// --- query cache --------------------------------------------------------------
const cache = new Map()
const CACHE_MAX = 400

function cached(key, compute) {
  if (cache.has(key)) {
    const v = cache.get(key)
    cache.delete(key)
    cache.set(key, v)
    return v
  }
  const v = compute()
  cache.set(key, v)
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value)
  return v
}

/**
 * Runs a panel target against a resolved time range.
 * target: { refId, metric, legend, color, scale, transform: { type: 'rolling', window } }
 */
export function runTarget(target, range, maxDataPoints = 400) {
  const step = target.interval ?? calculateInterval(range.to - range.from, maxDataPoints)
  const key = `${target.metric}|${range.from}|${range.to}|${step}|${JSON.stringify(target.transform || null)}|${target.scale ?? 1}|${target.sample || ''}`
  return cached(key, () => {
    const tf = target.transform
    if (tf?.type === 'rolling') {
      const ext = generateSeries(target.metric, range.from - tf.window, range.to, step)
      const per = Math.max(1, Math.round(tf.window / step))
      const stepH = step / HOUR
      const times = []
      const values = []
      let acc = 0
      for (let i = 0; i < ext.values.length; i++) {
        acc += ext.values[i] * stepH
        if (i >= per) acc -= ext.values[i - per] * stepH
        if (ext.times[i] >= range.from) {
          times.push(ext.times[i])
          values.push(tf.agg === 'mean' ? acc / (per * stepH) : acc)
        }
      }
      return { times, values, step }
    }
    if (tf?.type === 'cumulative') {
      const s = generateSeries(target.metric, range.from, range.to, step)
      let acc = 0
      return { times: s.times, values: s.values.map((v) => (acc += v * (step / HOUR))), step }
    }
    const s = generateSeries(target.metric, range.from, range.to, step, { point: target.sample === 'point' })
    if (target.scale && target.scale !== 1) s.values = s.values.map((v) => v * target.scale)
    return { ...s, step }
  })
}

/** Ratio series num / (sum of dens) * 100, rolling over `window`. */
export function runRatio(numTarget, denTargets, range, maxDataPoints, window = HOUR) {
  const tf = { type: 'rolling', window }
  const num = runTarget({ ...numTarget, transform: tf }, range, maxDataPoints)
  const dens = denTargets.map((d) => runTarget({ ...d, transform: tf }, range, maxDataPoints))
  const values = num.values.map((v, i) => {
    const d = dens.reduce((a, s) => a + (s.values[i] ?? 0), 0)
    return d > 0 ? (v / d) * 100 : null
  })
  return { times: num.times, values, step: num.step }
}

export function metricUnit(name) {
  return METRICS[name]?.unit ?? 'none'
}

export function listMetrics() {
  return Object.keys(METRICS).sort()
}

// --- reducers -------------------------------------------------------------------
export function reduceValues(values, reducer, step) {
  const vals = values.filter((v) => v != null && Number.isFinite(v))
  if (!vals.length) return null
  switch (reducer) {
    case 'total': // integral of a per-hour rate
      return vals.reduce((a, b) => a + b, 0) * (step / HOUR)
    case 'sum':
      return vals.reduce((a, b) => a + b, 0)
    case 'max':
      return Math.max(...vals)
    case 'min':
      return Math.min(...vals)
    case 'last':
      return vals[vals.length - 1]
    case 'first':
      return vals[0]
    case 'count':
      return vals.length
    case 'mean':
    default:
      return vals.reduce((a, b) => a + b, 0) / vals.length
  }
}

export const REDUCER_LABELS = {
  mean: 'Mean',
  max: 'Max',
  min: 'Min',
  last: 'Last',
  first: 'First',
  total: 'Total',
  sum: 'Total',
  count: 'Count',
}
