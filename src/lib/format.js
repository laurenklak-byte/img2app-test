// Value formatting with unit support. Returns parts so big stat values can
// render the suffix smaller than the number (e.g. "$262" + "K").

function autoDecimals(v) {
  if (!Number.isFinite(v) || v === 0) return 0
  const mag = Math.floor(Math.log10(Math.abs(v)))
  return Math.max(0, Math.min(3, 2 - mag))
}

function toFixed(v, decimals) {
  const d = decimals ?? autoDecimals(v)
  return v.toFixed(d)
}

function scaled(v, factor, suffixes, decimals) {
  let i = 0
  let x = v
  while (Math.abs(x) >= factor && i < suffixes.length - 1) {
    x /= factor
    i++
  }
  return { text: toFixed(x, decimals), suffix: suffixes[i] }
}

/**
 * @returns {{prefix: string, text: string, suffix: string}}
 */
export function formatParts(value, unit = 'none', decimals) {
  if (value == null || Number.isNaN(value)) return { prefix: '', text: 'No data', suffix: '' }
  const v = Number(value)
  switch (unit) {
    case 'currencyUSD': {
      const neg = v < 0
      const { text, suffix } = scaled(Math.abs(v), 1000, ['', 'K', 'M', 'B', 'T'], decimals)
      return { prefix: neg ? '-$' : '$', text, suffix }
    }
    case 'currencyEUR': {
      const { text, suffix } = scaled(v, 1000, ['', 'K', 'M', 'B', 'T'], decimals)
      return { prefix: '€', text, suffix }
    }
    case 'short': {
      const { text, suffix } = scaled(v, 1000, ['', ' K', ' Mil', ' Bil', ' Tri'], decimals)
      return { prefix: '', text, suffix }
    }
    case 'percent':
      return { prefix: '', text: toFixed(v, decimals), suffix: '%' }
    case 'percentunit':
      return { prefix: '', text: toFixed(v * 100, decimals), suffix: '%' }
    case 'reqps': {
      const { text, suffix } = scaled(v, 1000, ['', ' K', ' Mil'], decimals)
      return { prefix: '', text, suffix: `${suffix} req/s` }
    }
    case 'ops': {
      const { text, suffix } = scaled(v, 1000, ['', ' K', ' Mil'], decimals)
      return { prefix: '', text, suffix: `${suffix} ops/s` }
    }
    case 'ms':
      if (Math.abs(v) >= 1000) return { prefix: '', text: toFixed(v / 1000, decimals), suffix: ' s' }
      return { prefix: '', text: toFixed(v, decimals), suffix: ' ms' }
    case 's':
      if (Math.abs(v) >= 3600) return { prefix: '', text: toFixed(v / 3600, decimals), suffix: ' hour' }
      if (Math.abs(v) >= 60) return { prefix: '', text: toFixed(v / 60, decimals), suffix: ' min' }
      return { prefix: '', text: toFixed(v, decimals), suffix: ' s' }
    case 'bytes': {
      const { text, suffix } = scaled(v, 1024, [' B', ' KiB', ' MiB', ' GiB', ' TiB'], decimals)
      return { prefix: '', text, suffix }
    }
    case 'Bps': {
      const { text, suffix } = scaled(v, 1000, [' B/s', ' kB/s', ' MB/s', ' GB/s'], decimals)
      return { prefix: '', text, suffix }
    }
    case 'celsius':
      return { prefix: '', text: toFixed(v, decimals), suffix: '°C' }
    case 'count':
      return { prefix: '', text: toFixed(v, decimals ?? 0), suffix: '' }
    default:
      return { prefix: '', text: toFixed(v, decimals), suffix: '' }
  }
}

export function formatValue(value, unit, decimals) {
  const p = formatParts(value, unit, decimals)
  return `${p.prefix}${p.text}${p.suffix}`
}

/** Axis tick label: trims trailing zeros. */
export function formatTick(value, unit, step) {
  const absStep = Math.abs(step || 1)
  let decimals = 0
  if (unit === 'currencyUSD' || unit === 'short' || unit === 'reqps' || unit === 'bytes' || unit === 'Bps' || unit === 'ops') {
    const p = formatParts(value, unit, 2)
    p.text = String(Number(p.text))
    return `${p.prefix}${p.text}${p.suffix}`
  }
  if (unit === 'percentunit') {
    decimals = Math.max(0, -Math.floor(Math.log10(absStep * 100)))
  } else {
    decimals = Math.max(0, -Math.floor(Math.log10(absStep)))
  }
  return formatValue(value, unit, decimals)
}

/** Nice numeric ticks for a [min,max] scale on an axis of `px` pixels. */
export function numericTicks(min, max, px, minSpacing = 30) {
  if (!(max > min)) return { ticks: [min], step: 1 }
  const range = max - min
  const mags = Math.pow(10, Math.floor(Math.log10(range)) - 2)
  const mults = [1, 2, 2.5, 5]
  let step = null
  for (let m = mags; m < range * 10 && step == null; m *= 10) {
    for (const k of mults) {
      const s = m * k
      if ((s / range) * px >= minSpacing) {
        step = s
        break
      }
    }
  }
  if (step == null) step = range
  const ticks = []
  const start = Math.ceil(min / step - 1e-9) * step
  for (let t = start; t <= max + step * 1e-9; t += step) {
    ticks.push(Math.abs(t) < step * 1e-9 ? 0 : Number(t.toPrecision(12)))
    if (ticks.length > 50) break
  }
  return { ticks, step }
}

export function formatNumber(n) {
  return new Intl.NumberFormat('en-US').format(n)
}

export function timeAgo(ts, now = Date.now()) {
  const diff = Math.max(0, now - ts)
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'} ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`
  const d = Math.floor(h / 24)
  return `${d} day${d === 1 ? '' : 's'} ago`
}
