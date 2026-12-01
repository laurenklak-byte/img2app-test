import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageSurface } from '../components/layout/AppLayout.jsx'
import TimeRangePicker from '../components/dashboard/TimeRangePicker.jsx'
import { RefreshPicker } from '../components/dashboard/DashboardControls.jsx'
import TimeSeriesChart from '../components/charts/TimeSeriesChart.jsx'
import { Icons } from '../components/icons.jsx'
import { Button, IconButton, Select, cx } from '../components/ui.jsx'
import { useMeasure } from '../hooks/useMeasure.js'
import { useTimeRange } from '../state/useTimeRange.js'
import { useAppState } from '../state/AppState.jsx'
import { listMetrics, metricUnit, runTarget, reduceValues } from '../lib/metrics.js'
import { CLASSIC } from '../lib/color.js'
import { formatTime, formatDuration } from '../lib/time.js'
import { formatValue } from '../lib/format.js'

const EXPLORE = { uid: '__explore', time: { from: 'now-1h', to: 'now' }, refresh: '' }
const DEFAULT_METRIC = 'bank_transfers_settled'
const STYLES = [
  { id: 'lines', label: 'Lines' },
  { id: 'bars', label: 'Bars' },
  { id: 'points', label: 'Points' },
  { id: 'stacked', label: 'Stacked lines' },
]

function Graph({ series, range, tz, unit, style, onZoom, toggleSeries }) {
  const [ref, size] = useMeasure()
  return (
    <div className="rounded-[6px] border border-weak bg-panel">
      <div className="flex h-[39px] items-center px-[12px] text-[14px] font-medium text-text">Graph</div>
      <div ref={ref} className="h-[320px] px-[8px]">
        {size.width > 0 && series.length > 0 && (
          <TimeSeriesChart
            width={size.width}
            height={size.height}
            series={series}
            range={range}
            tz={tz}
            unit={unit}
            drawStyle={style === 'bars' ? 'bars' : 'line'}
            stacking={style === 'stacked' ? 'normal' : 'none'}
            interpolation="linear"
            lineWidth={style === 'points' ? 0 : 1}
            fillOpacity={style === 'stacked' ? 30 : style === 'bars' ? 80 : 10}
            showPoints={style === 'points'}
            onZoom={onZoom}
          />
        )}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-[12px] pt-[4px] pb-[10px]">
        {series.map((s, i) => (
          <button key={s.refId} type="button" onClick={() => toggleSeries(i)} className={cx('flex items-center gap-2 text-[14px]', s.hidden ? 'text-disabled' : 'text-text')}>
            <span className="h-[4px] w-[14px] rounded-full" style={{ background: s.hidden ? '#3a3d42' : s.color }} />
            {s.name}
          </button>
        ))}
      </div>
    </div>
  )
}

function DataTable({ series, tz, unit }) {
  const rows = useMemo(() => {
    if (!series.length) return []
    const times = series[0].times
    const out = []
    for (let i = times.length - 1; i >= 0 && out.length < 100; i--) out.push([times[i], ...series.map((s) => s.values[i])])
    return out
  }, [series])
  return (
    <div className="rounded-[6px] border border-weak bg-panel">
      <div className="flex h-[39px] items-center justify-between px-[12px] text-[14px] font-medium text-text">
        Table
        <span className="text-[13px] font-normal text-muted">Most recent {rows.length} of {series[0]?.times.length ?? 0} rows</span>
      </div>
      <div className="scrollbar-thin max-h-[320px] overflow-auto">
        <table className="w-full text-[14px]">
          <thead className="sticky top-0 bg-panel">
            <tr className="border-b border-weak">
              <th className="px-3 py-2 text-left font-medium text-[#6e9fff]">Time</th>
              {series.map((s) => (
                <th key={s.refId} className="px-3 py-2 text-right font-medium text-[#6e9fff]">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-weak hover:bg-hover/30">
                <td className="px-3 py-1.5 whitespace-nowrap text-text tabular-nums">{formatTime(r[0], tz)}</td>
                {r.slice(1).map((v, i) => (
                  <td key={i} className="px-3 py-1.5 text-right text-text tabular-nums">
                    {formatValue(v, unit)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function ExplorePage() {
  const tr = useTimeRange(EXPLORE)
  const { timeZone, notify } = useAppState()
  const [params, setParams] = useSearchParams()
  const metrics = params.getAll('metric')
  const queries = metrics.length ? metrics : [DEFAULT_METRIC]
  const [style, setStyle] = useState('lines')
  const [hidden, setHidden] = useState(() => new Set())
  const [measureRef, measured] = useMeasure()
  const width = measured.width ? Math.max(200, Math.round(measured.width / 50) * 50) : 900

  useEffect(() => {
    document.title = 'Explore - Grafana'
  }, [])

  const options = useMemo(() => listMetrics().map((m) => ({ value: m, label: m, description: metricUnit(m) !== 'none' ? `unit: ${metricUnit(m)}` : undefined })), [])

  const setQueries = (list) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev)
        p.delete('metric')
        list.forEach((m) => p.append('metric', m))
        return p
      },
      { replace: true },
    )

  const queryKey = queries.join('|')
  const refreshTick = tr.refreshTick
  const series = useMemo(
    () =>
      queryKey.split('|').map((m, i) => {
        const r = runTarget({ metric: m }, tr.range, width)
        const refId = String.fromCharCode(65 + i)
        return { refId, name: m, color: CLASSIC[i % CLASSIC.length], times: r.times, values: r.values, step: r.step, hidden: hidden.has(refId) }
      }),
    // refreshTick re-runs queries on manual refresh
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [queryKey, tr.range, width, refreshTick, hidden],
  )
  const unit = metricUnit(queries[0])
  const step = series[0]?.step

  const toggleSeries = (i) =>
    setHidden((prev) => {
      const n = new Set(prev)
      const id = series[i].refId
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  return (
    <PageSurface>
      <div ref={measureRef} className="flex flex-col gap-[16px] px-[16px] pt-[15px] pb-[24px]">
        <div className="flex flex-wrap items-center gap-[8px]">
          <h1 className="mr-2 flex items-center gap-2 text-[18px] font-medium text-text">
            <Icons.explore size={18} className="text-accent" /> Explore
          </h1>
          <div className="flex h-8 items-center gap-2 rounded-md border border-medium bg-panel px-2 text-[14px] text-text">
            <Icons.database size={15} className="text-[#e6522c]" /> grafanacloud-play-prom
          </div>
          <div className="ml-auto flex items-center gap-[8px]">
            <TimeRangePicker tr={tr} />
            <RefreshPicker tr={tr} />
          </div>
        </div>

        <div className="rounded-[6px] border border-weak bg-panel">
          {queries.map((m, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3 border-b border-weak px-[12px] py-[10px] last:border-b-0">
              <span className="w-5 text-[14px] font-medium text-[#6e9fff]">{String.fromCharCode(65 + i)}</span>
              <span className="text-[14px] text-muted">Metric</span>
              <Select searchable value={m} options={options} onChange={(v) => setQueries(queries.map((q, j) => (j === i ? v : q)))} width={320} />
              <span className="text-[13px] text-muted">
                {series[i] && `${series[i].values.length} points · mean ${formatValue(reduceValues(series[i].values, 'mean'), metricUnit(m))}`}
              </span>
              <div className="ml-auto flex gap-1">
                <IconButton icon="eye" label={hidden.has(String.fromCharCode(65 + i)) ? 'Show query' : 'Hide query'} onClick={() => toggleSeries(i)} className={cx('h-7 w-7', hidden.has(String.fromCharCode(65 + i)) && 'opacity-40')} />
                {queries.length > 1 && <IconButton icon="trash" label="Remove query" onClick={() => setQueries(queries.filter((_, j) => j !== i))} className="h-7 w-7" />}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button icon="plus" onClick={() => setQueries([...queries, options.find((o) => !queries.includes(o.value))?.value ?? DEFAULT_METRIC])} disabled={queries.length >= 6}>
            Add query
          </Button>
          <Button
            variant="primary"
            icon="sync"
            onClick={() => {
              tr.refresh()
              notify('Query executed', 'success')
            }}
          >
            Run query
          </Button>
          <span className="ml-2 text-[13px] text-muted">{step ? `Interval ${formatDuration(step)} · ${formatTime(tr.range.from, timeZone)} to ${formatTime(tr.range.to, timeZone)}` : ''}</span>
          <div className="ml-auto flex h-[30px] items-center rounded-[6px] border border-weak bg-canvas p-[2px]" role="radiogroup" aria-label="Graph style">
            {STYLES.map((s) => (
              <button key={s.id} type="button" role="radio" aria-checked={style === s.id} onClick={() => setStyle(s.id)} className={cx('h-[24px] rounded-[4px] px-2 text-[13px] font-medium', style === s.id ? 'bg-hover text-strong-text' : 'text-muted hover:text-text')}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        {tr.loading && <div className="relative h-[2px] overflow-hidden"><div className="panel-loading-bar" /></div>}
        <Graph series={series} range={tr.range} tz={timeZone} unit={unit} style={style} onZoom={(from, to) => tr.setRaw({ from: String(Math.round(from)), to: String(Math.round(to)) })} toggleSeries={toggleSeries} />
        <DataTable series={series.filter((s) => !s.hidden)} tz={timeZone} unit={unit} />
      </div>
    </PageSurface>
  )
}
