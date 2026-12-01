import { useMemo, useState } from 'react'
import TimeSeriesChart from '../charts/TimeSeriesChart.jsx'
import { resolveColor } from '../../lib/color.js'
import { reduceValues, REDUCER_LABELS } from '../../lib/metrics.js'
import { formatValue } from '../../lib/format.js'
import { cx } from '../ui.jsx'

function LegendMarker({ color }) {
  return <span className="inline-block h-[4px] w-[14px] shrink-0 rounded-full" style={{ background: resolveColor(color) }} />
}

/** Click isolates a series; ctrl/cmd-click toggles it. */
function useSeriesVisibility(names) {
  const [hidden, setHidden] = useState(() => new Set())
  const onClick = (name, e) => {
    setHidden((prev) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        const n = new Set(prev)
        if (n.has(name)) n.delete(name)
        else n.add(name)
        return n
      }
      const othersHidden = names.filter((x) => x !== name).every((x) => prev.has(x))
      if (othersHidden && !prev.has(name)) return new Set()
      return new Set(names.filter((x) => x !== name))
    })
  }
  return [hidden, onClick]
}

export default function TimeSeriesPanel({ panel, width, height, data, range, tz, onZoom }) {
  const opts = panel.options || {}
  const fc = panel.fieldConfig || {}
  const legend = opts.legend || { mode: 'list' }
  const showLegend = legend.show !== false && data.series.length > 0
  const names = data.series.map((s) => s.name)
  const [hidden, onLegendClick] = useSeriesVisibility(names)

  const series = useMemo(() => data.series.map((s) => ({ ...s, hidden: hidden.has(s.name) })), [data.series, hidden])

  const calcs = legend.calcs || []
  const tableRows = calcs.length
    ? data.series.map((s) => ({ s, vals: calcs.map((c) => reduceValues(s.values, c, s.step)) }))
    : []

  let legendH = 0
  if (showLegend) {
    if (legend.mode === 'table') legendH = Math.min(Math.round(height * 0.4), 28 + data.series.length * 24)
    else legendH = 24
  }
  const chartH = Math.max(40, height - legendH)

  return (
    <div className="flex h-full w-full flex-col">
      <TimeSeriesChart
        width={width}
        height={chartH}
        series={series}
        range={range}
        tz={tz}
        unit={data.unit}
        decimals={fc.decimals}
        drawStyle={opts.drawStyle}
        stacking={opts.stacking}
        interpolation={opts.interpolation}
        axisLabel={opts.axisLabel}
        lineWidth={fc.lineWidth ?? 1}
        fillOpacity={fc.fillOpacity ?? 0}
        gradientMode={fc.gradientMode}
        min={fc.min}
        max={fc.max}
        onZoom={onZoom}
      />
      {showLegend && legend.mode !== 'table' && (
        <div className="flex h-[24px] shrink-0 flex-wrap items-center gap-x-[14px] overflow-hidden pl-[12px] text-[12px]">
          {data.series.map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={(e) => onLegendClick(s.name, e)}
              className={cx('flex items-center gap-[8px] whitespace-nowrap transition-opacity', hidden.has(s.name) ? 'text-disabled opacity-60' : 'text-text hover:text-strong-text')}
              title="Click to isolate, Ctrl/Cmd+click to toggle"
            >
              <LegendMarker color={hidden.has(s.name) ? '#4b4e55' : s.color} />
              {s.name}
            </button>
          ))}
        </div>
      )}
      {showLegend && legend.mode === 'table' && (
        <div className="scrollbar-thin min-h-0 shrink-0 overflow-y-auto pr-[4px]" style={{ height: legendH }}>
          <table className="w-full border-collapse text-[12px]">
            <thead className="sticky top-0 bg-panel">
              <tr className="h-[26px] text-left text-strong-text">
                <th className="w-[38px]" />
                <th className="font-medium">Name</th>
                {calcs.map((c) => (
                  <th key={c} className="w-[60px] pr-[14px] text-right font-medium">
                    {REDUCER_LABELS[c]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map(({ s, vals }) => (
                <tr
                  key={s.name}
                  onClick={(e) => onLegendClick(s.name, e)}
                  className={cx('h-[24px] cursor-pointer border-t border-weak transition-colors hover:bg-hover/40', hidden.has(s.name) ? 'text-disabled' : 'text-text')}
                >
                  <td className="pl-[8px]">
                    <LegendMarker color={hidden.has(s.name) ? '#4b4e55' : s.color} />
                  </td>
                  <td className="truncate">{s.name}</td>
                  {vals.map((v, i) => (
                    <td key={i} className="pr-[14px] text-right tabular-nums">
                      {formatValue(v, data.unit, fc.decimals ?? (Math.abs(v) < 100 ? 1 : 0))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
