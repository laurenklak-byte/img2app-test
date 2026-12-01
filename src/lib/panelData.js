// Turns panel definitions into data frames for the visualizations.
import { runTarget, runRatio, reduceValues, metricUnit } from './metrics.js'
import { HOUR } from './time.js'
import { resolveColor, CLASSIC } from './color.js'

export function thresholdColor(value, fieldConfig = {}) {
  const th = fieldConfig.thresholds
  if (!th || !th.length) return resolveColor(fieldConfig.color || 'green')
  let c = th[0].color
  for (const step of th) {
    if (step.value == null || (value != null && value >= step.value)) c = step.color
  }
  return resolveColor(c)
}

export function panelRange(panel, range, now) {
  if (!panel.timeFrom) return range
  const m = String(panel.timeFrom).match(/^(\d+)([mhd])$/)
  if (!m) return range
  const ms = parseInt(m[1], 10) * { m: 60000, h: HOUR, d: 24 * HOUR }[m[2]]
  const to = now ?? range.to
  return { from: to - ms, to }
}

export function computePanelData(panel, range, width = 400) {
  const mdp = Math.max(20, Math.round(width))
  const fc = panel.fieldConfig || {}
  const opts = panel.options || {}
  const targets = panel.targets || []

  if (panel.type === 'timeseries') {
    const series = targets.map((t, i) => {
      const r = runTarget(t, range, mdp)
      return {
        refId: t.refId || String.fromCharCode(65 + i),
        name: t.legend || t.metric,
        metric: t.metric,
        color: t.color || CLASSIC[i % CLASSIC.length],
        fillOpacity: t.fillOpacity,
        times: r.times,
        values: r.values,
        step: r.step,
      }
    })
    return { series, unit: fc.unit ?? metricUnit(targets[0]?.metric) }
  }

  if (panel.type === 'stat') {
    let value
    let spark
    const unit = fc.unit ?? metricUnit(targets[0]?.metric)
    if (opts.reduce === 'ratio') {
      const num = runTarget(targets[0], range, mdp)
      const den = targets.map((t) => runTarget(t, range, mdp))
      const a = reduceValues(num.values, 'total', num.step)
      const b = den.reduce((acc, s) => acc + reduceValues(s.values, 'total', s.step), 0)
      value = b > 0 ? (a / b) * 100 : null
      spark = runRatio(targets[0], targets, range, mdp, HOUR)
    } else {
      const raw = runTarget(targets[0], range, mdp)
      value = reduceValues(raw.values, opts.reduce || 'mean', raw.step)
      spark = opts.sparkline ? runTarget({ ...targets[0], transform: opts.sparkline }, range, mdp) : raw
    }
    const color = thresholdColor(value, fc)
    return { value, unit, color, spark, name: targets[0]?.legend }
  }

  if (panel.type === 'gauge' || panel.type === 'bargauge') {
    const items = targets.map((t, i) => {
      const r = runTarget(t, range, mdp)
      const v = reduceValues(r.values, opts.reduce || 'mean', r.step)
      return { name: t.legend || t.metric, value: v, color: fc.thresholds ? thresholdColor(v, fc) : resolveColor(t.color || fc.color || CLASSIC[i % CLASSIC.length]) }
    })
    return { items, unit: fc.unit ?? metricUnit(targets[0]?.metric) }
  }

  if (panel.type === 'table') {
    const calcs = opts.calcs || ['mean', 'max']
    const rows = targets.map((t) => {
      const r = runTarget(t, range, mdp)
      const row = { name: t.legend || t.metric }
      for (const c of calcs) row[c] = reduceValues(r.values, c, r.step)
      return row
    })
    return { rows, calcs, unit: fc.unit ?? metricUnit(targets[0]?.metric) }
  }

  return {}
}

/** Flattens panel data into a table for the inspector / CSV export. */
export function panelDataTable(panel, data) {
  if (data.series) {
    const header = ['Time', ...data.series.map((s) => s.name)]
    const times = data.series[0]?.times ?? []
    const rows = times.map((t, i) => [t, ...data.series.map((s) => s.values[i])])
    return { header, rows, timeCol: 0 }
  }
  if (panel.type === 'stat') {
    const header = ['Time', data.name || panel.title]
    const rows = (data.spark?.times ?? []).map((t, i) => [t, data.spark.values[i]])
    return { header, rows, timeCol: 0, summary: data.value }
  }
  if (data.items) return { header: ['Name', 'Value'], rows: data.items.map((i) => [i.name, i.value]) }
  if (data.rows) return { header: ['Name', ...data.calcs], rows: data.rows.map((r) => [r.name, ...data.calcs.map((c) => r[c])]) }
  return { header: [], rows: [] }
}
