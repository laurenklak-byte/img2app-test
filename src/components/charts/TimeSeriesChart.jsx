import { useMemo, useRef, useState, useId } from 'react'
import { createPortal } from 'react-dom'
import { timeTicks, formatTime } from '../../lib/time.js'
import { numericTicks, formatTick, formatValue } from '../../lib/format.js'
import { resolveColor, alpha } from '../../lib/color.js'
import { measureText, yRange, linePath, areaPath, nearestIndex } from './chartUtils.js'

const AXIS_FONT = 12
const GRID = 'rgba(240, 250, 255, 0.09)'
const TOP_PAD = 8
const RIGHT_PAD = 8
const X_AXIS_H = 22

/**
 * SVG time series chart with axes, grid, hover crosshair + tooltip and
 * drag-to-zoom. Series share a time axis.
 */
export default function TimeSeriesChart({
  width,
  height,
  series,
  range,
  tz,
  unit = 'none',
  decimals,
  drawStyle = 'line',
  stacking = 'none',
  interpolation = 'linear',
  axisLabel,
  lineWidth = 1,
  fillOpacity = 0,
  gradientMode = 'none',
  min,
  max,
  onZoom,
  showPoints = false,
}) {
  const uid = useId().replace(/:/g, '')
  const svgRef = useRef(null)
  const [hover, setHover] = useState(null) // { idx, x, y, clientX, clientY }
  const [drag, setDrag] = useState(null) // { x0, x1 }

  const visible = useMemo(() => series.filter((s) => !s.hidden), [series])
  const times = visible[0]?.times ?? series[0]?.times ?? []
  const stacked = stacking === 'normal'

  // stacked cumulative values
  const layers = useMemo(() => {
    if (!stacked) return visible.map((s) => ({ s, top: s.values, bottom: null }))
    const acc = new Array(times.length).fill(0)
    return visible.map((s) => {
      const bottom = acc.slice()
      const top = s.values.map((v, i) => (acc[i] += v ?? 0))
      return { s, top, bottom }
    })
  }, [visible, stacked, times.length])

  const allVals = useMemo(() => {
    const out = []
    for (const l of layers) for (const v of l.top) out.push(v)
    if (drawStyle === 'bars' || fillOpacity > 0) out.push(0)
    return out
  }, [layers, drawStyle, fillOpacity])

  const [yMin, yMax] = useMemo(() => yRange(allVals, { min, max }), [allVals, min, max])

  // layout
  const axisLabelW = axisLabel ? 20 : 0
  const plotTop = TOP_PAD
  const plotH = Math.max(10, height - TOP_PAD - X_AXIS_H)
  const minSpacing = Math.max(16, Math.min(30, plotH / 7))
  const { ticks: yTicks, step: yStep } = numericTicks(yMin, yMax, plotH, minSpacing)
  const yLabels = yTicks.map((v) => formatTick(v, unit, yStep))
  const yLabelW = Math.ceil(Math.max(0, ...yLabels.map((l) => measureText(l, AXIS_FONT)))) + 6
  const plotLeft = axisLabelW + yLabelW + 6
  const plotW = Math.max(10, width - plotLeft - RIGHT_PAD)
  const xTicks = timeTicks(range.from, range.to, plotW, tz, 50)

  const span = range.to - range.from || 1
  const xOf = (t) => plotLeft + ((t - range.from) / span) * plotW
  const yOf = (v) => plotTop + plotH - ((v - yMin) / (yMax - yMin || 1)) * plotH
  const tOfX = (x) => range.from + ((x - plotLeft) / plotW) * span

  const step = times.length > 1 ? times[1] - times[0] : span
  const stepPx = (step / span) * plotW

  const paths = useMemo(() => {
    return layers.map(({ s, top, bottom }) => {
      const color = resolveColor(s.color)
      const fo = (s.fillOpacity ?? fillOpacity) / 100
      if (drawStyle === 'bars') {
        const bw = Math.max(1, stepPx * 0.92)
        let d = ''
        for (let i = 0; i < times.length; i++) {
          const v = top[i]
          if (v == null) continue
          const b = bottom ? bottom[i] : 0
          if (v === b) continue
          const x = xOf(times[i]) - bw / 2
          const y1 = yOf(v)
          const y0 = yOf(b)
          d += `M${x.toFixed(2)},${y0.toFixed(2)}V${y1.toFixed(2)}h${bw.toFixed(2)}V${y0.toFixed(2)}Z`
        }
        return { key: s.name, color, bars: d, fo: fo || 1 }
      }
      const pts = times.map((t, i) => (top[i] == null ? null : [+xOf(t).toFixed(2), +yOf(top[i]).toFixed(2)]))
      const line = linePath(pts, interpolation)
      let area = null
      if (fo > 0) {
        if (bottom) {
          // band between bottom and top
          const lower = times.map((t, i) => [+xOf(t).toFixed(2), +yOf(bottom[i]).toFixed(2)]).reverse()
          area = `${linePath(pts, interpolation)}L${lower.map((p) => p.join(',')).join('L')}Z`
        } else area = areaPath(pts, yOf(Math.max(yMin, 0)), interpolation)
      }
      return { key: s.name, color, line, area, fo, lw: s.lineWidth ?? lineWidth, pts }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layers, width, height, yMin, yMax, range.from, range.to, drawStyle, interpolation, fillOpacity, lineWidth])

  const localX = (e) => {
    const r = svgRef.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const onMove = (e) => {
    const { x, y } = localX(e)
    if (drag) setDrag((d) => ({ ...d, x1: Math.max(plotLeft, Math.min(plotLeft + plotW, x)) }))
    if (x < plotLeft || x > plotLeft + plotW || y < plotTop || y > plotTop + plotH || !times.length) {
      setHover(null)
      return
    }
    const idx = nearestIndex(times, tOfX(x))
    setHover({ idx, x: xOf(times[idx]), y, clientX: e.clientX, clientY: e.clientY })
  }

  const onDown = (e) => {
    if (e.button !== 0 || !onZoom) return
    const { x } = localX(e)
    if (x < plotLeft || x > plotLeft + plotW) return
    setDrag({ x0: x, x1: x })
  }

  const onUp = () => {
    if (drag && Math.abs(drag.x1 - drag.x0) > 4) {
      const a = tOfX(Math.min(drag.x0, drag.x1))
      const b = tOfX(Math.max(drag.x0, drag.x1))
      onZoom?.(Math.round(a), Math.round(b))
    }
    setDrag(null)
  }

  const yAxisX = axisLabelW + yLabelW

  return (
    <div className="relative select-none" style={{ width, height }}>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="block overflow-hidden"
        onMouseMove={onMove}
        onMouseLeave={() => {
          setHover(null)
          setDrag(null)
        }}
        onMouseDown={onDown}
        onMouseUp={onUp}
        style={{ cursor: onZoom ? 'crosshair' : 'default' }}
      >
        <defs>
          {paths.map((p, i) => (
            <linearGradient key={i} id={`${uid}-g${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={p.color} stopOpacity={gradientMode === 'opacity' ? Math.min(1, p.fo * 1.6) : p.fo} />
              <stop offset="1" stopColor={p.color} stopOpacity={gradientMode === 'opacity' ? 0 : p.fo} />
            </linearGradient>
          ))}
          <clipPath id={`${uid}-clip`}>
            <rect x={plotLeft} y={plotTop - 1} width={plotW} height={plotH + 2} />
          </clipPath>
        </defs>

        {/* grid */}
        <g stroke={GRID} strokeWidth={1}>
          {yTicks.map((v) => (
            <line key={`y${v}`} x1={plotLeft} x2={plotLeft + plotW} y1={Math.round(yOf(v)) + 0.5} y2={Math.round(yOf(v)) + 0.5} />
          ))}
          {xTicks.map((t) => (
            <line key={`x${t.ts}`} x1={Math.round(xOf(t.ts)) + 0.5} x2={Math.round(xOf(t.ts)) + 0.5} y1={plotTop} y2={plotTop + plotH} />
          ))}
        </g>

        {/* y axis labels */}
        <g fill="#c2c7ce" fontSize={AXIS_FONT} fontFamily="Inter Variable, Inter, sans-serif">
          {yTicks.map((v, i) => (
            <text key={`yl${v}`} x={yAxisX} y={yOf(v)} textAnchor="end" dominantBaseline="central">
              {yLabels[i]}
            </text>
          ))}
          {xTicks.map((t) => (
            <text key={`xl${t.ts}`} x={xOf(t.ts)} y={plotTop + plotH + 15} textAnchor="middle" dominantBaseline="central">
              {t.label}
            </text>
          ))}
          {axisLabel && (
            <text x={9} y={plotTop + plotH / 2} transform={`rotate(-90 9 ${plotTop + plotH / 2})`} textAnchor="middle" dominantBaseline="central" fontSize={13}>
              {axisLabel}
            </text>
          )}
        </g>

        {/* series */}
        <g clipPath={`url(#${uid}-clip)`}>
          {paths.map((p, i) =>
            p.bars !== undefined ? (
              <path key={p.key} d={p.bars} fill={alpha(p.color, p.fo)} />
            ) : (
              <g key={p.key}>
                {p.area && <path d={p.area} fill={`url(#${uid}-g${i})`} />}
                {p.lw > 0 && <path d={p.line} fill="none" stroke={p.color} strokeWidth={p.lw} strokeLinejoin="round" strokeLinecap="round" />}
                {showPoints && p.pts.map((pt, j) => pt && <circle key={j} cx={pt[0]} cy={pt[1]} r={2.5} fill={p.color} />)}
              </g>
            ),
          )}
        </g>

        {/* hover */}
        {hover && !drag && (
          <g pointerEvents="none">
            <line x1={hover.x + 0.5} x2={hover.x + 0.5} y1={plotTop} y2={plotTop + plotH} stroke="rgba(204,204,220,0.55)" strokeDasharray="4 3" />
            <line x1={plotLeft} x2={plotLeft + plotW} y1={hover.y + 0.5} y2={hover.y + 0.5} stroke="rgba(204,204,220,0.35)" strokeDasharray="4 3" />
            {drawStyle !== 'bars' &&
              layers.map(({ s, top }) =>
                top[hover.idx] == null ? null : (
                  <circle key={s.name} cx={hover.x} cy={yOf(top[hover.idx])} r={4} fill={resolveColor(s.color)} stroke="#121418" strokeWidth={1.5} />
                ),
              )}
            {drawStyle === 'bars' && <rect x={hover.x - Math.max(2, stepPx) / 2} y={plotTop} width={Math.max(2, stepPx)} height={plotH} fill="rgba(255,255,255,0.08)" />}
          </g>
        )}
        {drag && Math.abs(drag.x1 - drag.x0) > 1 && (
          <rect x={Math.min(drag.x0, drag.x1)} y={plotTop} width={Math.abs(drag.x1 - drag.x0)} height={plotH} fill="rgba(120,120,130,0.22)" stroke="rgba(160,160,170,0.5)" />
        )}
      </svg>

      {hover && !drag && <ChartTooltip hover={hover} times={times} layers={layers} tz={tz} unit={unit} decimals={decimals} />}
    </div>
  )
}

function ChartTooltip({ hover, times, layers, tz, unit, decimals }) {
  const t = times[hover.idx]
  const rows = layers.map(({ s }) => ({ name: s.name, color: resolveColor(s.color), value: s.values[hover.idx] }))
  const w = 260
  let left = hover.clientX + 16
  if (left + w > window.innerWidth - 8) left = hover.clientX - w - 16
  const top = Math.min(hover.clientY + 16, window.innerHeight - 40 - rows.length * 24)
  return createPortal(
    <div
      role="tooltip"
      className="pointer-events-none fixed z-[1000] min-w-[180px] rounded-md border border-weak bg-elevated py-1.5 shadow-[0_4px_16px_rgba(1,4,9,0.75)]"
      style={{ left, top, maxWidth: w }}
    >
      <div className="border-b border-weak px-3 pb-1.5 text-[13px] font-medium text-text">{formatTime(t, tz, 'YYYY-MM-DD HH:mm:ss')}</div>
      <div className="px-3 pt-1.5">
        {rows.map((r) => (
          <div key={r.name} className="flex items-center gap-2 py-[2px] text-[13px]">
            <span className="h-[3px] w-[14px] shrink-0 rounded-full" style={{ background: r.color }} />
            <span className="min-w-0 flex-1 truncate text-muted">{r.name}</span>
            <span className="ml-3 font-medium text-strong-text tabular-nums">{formatValue(r.value, unit, decimals ?? (Math.abs(r.value) < 100 ? 1 : 0))}</span>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  )
}
