// Shared chart helpers: text measurement, scales, path builders.

let ctx = null
const widthCache = new Map()

export function measureText(text, fontSize = 12, weight = 400) {
  const key = `${weight}|${fontSize}|${text}`
  const hit = widthCache.get(key)
  if (hit != null) return hit
  if (!ctx) {
    const c = document.createElement('canvas')
    ctx = c.getContext('2d')
  }
  ctx.font = `${weight} ${fontSize}px "Inter Variable", Inter, Arial, sans-serif`
  const w = ctx.measureText(text).width
  if (widthCache.size > 5000) widthCache.clear()
  widthCache.set(key, w)
  return w
}

/** Y range with Grafana-like padding: soft-min at 0 for positive data, rounded max. */
export function yRange(values, { softMin, softMax, min: hardMin, max: hardMax } = {}) {
  let lo = Infinity
  let hi = -Infinity
  for (const v of values) {
    if (v == null || !Number.isFinite(v)) continue
    if (v < lo) lo = v
    if (v > hi) hi = v
  }
  if (!Number.isFinite(lo)) return [0, 1]
  if (lo === hi) {
    const d = Math.abs(lo) || 1
    return [hardMin ?? (lo >= 0 ? 0 : lo - d), hardMax ?? hi + d]
  }
  let min
  if (hardMin != null) min = hardMin
  else if (softMin != null) min = Math.min(softMin, lo)
  else if (lo >= 0 && lo <= 0.35 * hi) min = 0
  else min = lo - 0.1 * (hi - lo)
  let max
  if (hardMax != null) max = hardMax
  else {
    const pad = 0.1 * (hi - min)
    const mag = Math.pow(10, Math.floor(Math.log10(hi - min)) - 1)
    max = Math.ceil((hi + pad) / mag) * mag
    if (softMax != null) max = Math.max(max, softMax)
  }
  if (hardMin == null && softMin == null && min !== 0) {
    const mag = Math.pow(10, Math.floor(Math.log10(max - min)) - 1)
    min = Math.floor(min / mag) * mag
  }
  return [min, max]
}

/** Builds an SVG path for points [[x,y]|null...] (null = gap). */
export function linePath(points, interpolation = 'linear') {
  let d = ''
  let seg = []
  const flush = () => {
    if (!seg.length) return
    if (interpolation === 'smooth' && seg.length > 2) d += monotonePath(seg)
    else if (interpolation === 'stepAfter') {
      d += `M${seg[0][0]},${seg[0][1]}`
      for (let i = 1; i < seg.length; i++) d += `H${seg[i][0]}V${seg[i][1]}`
    } else {
      d += `M${seg[0][0]},${seg[0][1]}`
      for (let i = 1; i < seg.length; i++) d += `L${seg[i][0]},${seg[i][1]}`
    }
    seg = []
  }
  for (const p of points) {
    if (p == null) flush()
    else seg.push(p)
  }
  flush()
  return d
}

/** Monotone cubic interpolation (Fritsch–Carlson), as used for "smooth" lines. */
function monotonePath(pts) {
  const n = pts.length
  const dx = []
  const dy = []
  const m = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0])
    dy.push(pts[i + 1][1] - pts[i][1])
    m.push(dx[i] === 0 ? 0 : dy[i] / dx[i])
  }
  const t = [m[0]]
  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) t.push(0)
    else {
      const w1 = 2 * dx[i] + dx[i - 1]
      const w2 = dx[i] + 2 * dx[i - 1]
      t.push((w1 + w2) / (w1 / m[i - 1] + w2 / m[i]))
    }
  }
  t.push(m[n - 2])
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += `C${pts[i][0] + h},${pts[i][1] + h * t[i]} ${pts[i + 1][0] - h},${pts[i + 1][1] - h * t[i + 1]} ${pts[i + 1][0]},${pts[i + 1][1]}`
  }
  return d
}

/** Area path: line path closed down to baseline y0 for each contiguous segment. */
export function areaPath(points, y0, interpolation = 'linear') {
  let d = ''
  let seg = []
  const flush = () => {
    if (seg.length < 2) {
      seg = []
      return
    }
    const top = linePath(seg, interpolation)
    d += `${top}L${seg[seg.length - 1][0]},${y0}L${seg[0][0]},${y0}Z`
    seg = []
  }
  for (const p of points) {
    if (p == null) flush()
    else seg.push(p)
  }
  flush()
  return d
}

export function nearestIndex(times, t) {
  let lo = 0
  let hi = times.length - 1
  if (hi < 0) return -1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (times[mid] < t) lo = mid
    else hi = mid
  }
  return Math.abs(times[lo] - t) <= Math.abs(times[hi] - t) ? lo : hi
}
