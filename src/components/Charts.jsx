import React, { useEffect, useMemo, useRef, useState } from 'react'
import { timeTicks, fmtAbs } from '../time.js'
import { formatStat } from '../data.js'

function useSize() {
  const ref = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, size]
}

function niceMax(max, n = 4) {
  if (max <= 0) return { max: 1, step: 0.25 }
  const raw = max / n
  const pow = Math.pow(10, Math.floor(Math.log10(raw)))
  const f = raw / pow
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * pow
  return { step, max: Math.ceil(max / step) * step }
}

const yFormatters = {
  money: (v) => '$' + (v >= 1000 ? v / 1000 + 'K' : v),
  num: (v) => String(v),
}

export function Panel({ title, children, className = '', right }) {
  return (
    <section className={`bg-panel border border-line rounded-[3px] flex flex-col min-w-0 ${className}`}>
      {title && (
        <header className="h-8 px-3 pt-2 flex items-center justify-between shrink-0">
          <h3 className="text-[14px] font-medium text-fg truncate" title={title}>{title}</h3>
          {right}
        </header>
      )}
      {children}
    </section>
  )
}

const TILE_BG = {
  green: 'linear-gradient(135deg,#3f9a3c,#6cbb62)',
  'green-light': 'linear-gradient(135deg,#55ad4a,#72bf68)',
  red: 'linear-gradient(180deg,#e03c54,#ec4a5f)',
  blue: 'linear-gradient(160deg,#1c3fe0,#3b78e7)',
  purple: 'linear-gradient(160deg,#8c3fc8,#b46bd6)',
}

export function StatTile({ stat }) {
  const { title, value, format, color, spark, min } = stat
  const [ref, { w, h }] = useSize()
  const { num, suffix } = formatStat(value, format)
  const path = useMemo(() => {
    if (!spark || !w || !h) return null
    const raw = spark.pts.map((p) => p.v)
    const k = Math.max(1, Math.ceil(raw.length / 70))
    const vals = []
    for (let i = 0; i < raw.length; i += k) { const c = raw.slice(i, i + k); vals.push(c.reduce((a, b) => a + b, 0) / c.length) }
    const lo = min ?? Math.min(...vals)
    const hi = Math.max(...vals)
    const top = h * 0.4
    const x = (i) => (i / Math.max(1, vals.length - 1)) * w
    const y = (v) => h - 1 - ((v - lo) / Math.max(1e-9, hi - lo)) * (h - top - 1)
    const line = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')
    return { line, area: `${line}L${w},${h}L0,${h}Z` }
  }, [spark, w, h, min])
  return (
    <Panel title={title} className="h-[180px]">
      <div ref={ref} className="relative flex-1 m-[1px] mt-1 overflow-hidden" style={{ background: TILE_BG[color] }}>
        {path && (
          <svg width={w} height={h} className="absolute inset-0">
            <path d={path.area} fill="rgba(255,255,255,0.45)" />
            <path d={path.line} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1" />
          </svg>
        )}
        <div className="absolute inset-0 flex items-center justify-center text-white font-semibold leading-none" style={{ textShadow: '0 1px 4px rgba(0,0,0,.25)' }}>
          <span className="text-[46px] tracking-tight">{num}</span>
          {suffix && <span className="text-[26px] ml-0.5 mt-2">{suffix}</span>}
        </div>
      </div>
    </Panel>
  )
}

export function TimeSeries({ chart, from, to }) {
  const { kind, stacked, series, unit, yFmt = 'num', area, legend } = chart
  const [ref, { w, h }] = useSize()
  const [hover, setHover] = useState(null)
  const [hidden, setHidden] = useState({})
  const visible = series.filter((s) => !hidden[s.name])
  const fmtY = yFormatters[yFmt]

  const m = { l: unit ? 56 : 46, r: 10, t: 8, b: 24 }
  const pw = Math.max(10, w - m.l - m.r)
  const ph = Math.max(10, h - m.t - m.b)

  const geo = useMemo(() => {
    const n = series[0].points.length
    let max = 0
    for (let i = 0; i < n; i++) {
      if (stacked) max = Math.max(max, visible.reduce((a, s) => a + s.points[i].v, 0))
      else visible.forEach((s) => (max = Math.max(max, s.points[i].v)))
    }
    return { n, ...niceMax(max) }
  }, [series, hidden, stacked])

  const x = (t) => m.l + ((t - from) / (to - from)) * pw
  const y = (v) => m.t + ph - (v / geo.max) * ph
  const yTicks = []
  for (let v = 0; v <= geo.max + 1e-9; v += geo.step) yTicks.push(+v.toFixed(6))
  const xt = timeTicks(from, to, Math.max(3, Math.floor(pw / 70)))

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - r.left
    if (px < m.l || px > m.l + pw) return setHover(null)
    const t = from + ((px - m.l) / pw) * (to - from)
    const pts = series[0].points
    let best = 0
    pts.forEach((p, i) => { if (Math.abs(p.t - t) < Math.abs(pts[best].t - t)) best = i })
    setHover({ i: best, px, py: e.clientY - r.top })
  }

  const stats = series.map((s) => {
    const vs = s.points.map((p) => p.v)
    return { ...s, mean: vs.reduce((a, b) => a + b, 0) / vs.length, max: Math.max(...vs) }
  })

  let bars = null
  if (kind === 'bars' && w) {
    const bw = Math.max(1, (pw / geo.n) * 0.92)
    bars = []
    for (let i = 0; i < geo.n; i++) {
      let acc = 0
      visible.forEach((s) => {
        const v = s.points[i].v
        const y0 = y(stacked ? acc : 0)
        const y1 = y(stacked ? acc + v : v)
        bars.push(<rect key={s.name + i} x={x(s.points[i].t) - bw / 2} y={y1} width={bw} height={Math.max(0, y0 - y1)} fill={s.color} opacity="0.85" />)
        if (stacked) acc += v
      })
    }
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col px-2 pb-2">
      <div ref={ref} className="relative flex-1 min-h-0">
        {w > 0 && (
          <svg width={w} height={h} onMouseMove={onMove} onMouseLeave={() => setHover(null)} className="absolute inset-0 select-none">
            {yTicks.map((v) => (
              <g key={v}>
                <line x1={m.l} x2={m.l + pw} y1={y(v)} y2={y(v)} stroke="rgba(204,204,220,0.12)" />
                <text x={m.l - 6} y={y(v) + 4} textAnchor="end" fontSize="12" fill="#ccccdc">{fmtY(v)}</text>
              </g>
            ))}
            {xt.ticks.map((t) => (
              <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={m.t} y2={m.t + ph} stroke="rgba(204,204,220,0.08)" />
                <text x={x(t)} y={h - 6} textAnchor="middle" fontSize="12" fill="#ccccdc">{xt.fmt(t)}</text>
              </g>
            ))}
            {unit && (
              <text transform={`translate(12 ${m.t + ph / 2}) rotate(-90)`} textAnchor="middle" fontSize="12" fill="#ccccdc">{unit}</text>
            )}
            {bars}
            {kind === 'line' &&
              visible.map((s, si) => {
                const d = s.points.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join('')
                return (
                  <g key={s.name}>
                    {area && si === 0 && <path d={`${d}L${x(s.points.at(-1).t)},${y(0)}L${x(s.points[0].t)},${y(0)}Z`} fill={s.color} opacity="0.12" />}
                    <path d={d} fill="none" stroke={s.color} strokeWidth="1.3" strokeLinejoin="round" />
                  </g>
                )
              })}
            {hover && (
              <>
                <line x1={x(series[0].points[hover.i].t)} x2={x(series[0].points[hover.i].t)} y1={m.t} y2={m.t + ph} stroke="rgba(255,255,255,.4)" strokeDasharray="3 3" />
                {kind === 'line' && visible.map((s) => (
                  <circle key={s.name} cx={x(s.points[hover.i].t)} cy={y(s.points[hover.i].v)} r="3.5" fill={s.color} stroke="#181b1f" />
                ))}
              </>
            )}
          </svg>
        )}
        {hover && (
          <div
            className="absolute z-20 pointer-events-none bg-[#1f2128] border border-line rounded shadow-lg px-2.5 py-2 text-[12px] whitespace-nowrap"
            style={{ left: Math.min(hover.px + 12, Math.max(0, w - 170)), top: Math.max(0, hover.py - 20) }}
          >
            <div className="text-dim mb-1">{fmtAbs(series[0].points[hover.i].t)}</div>
            {visible.map((s) => (
              <div key={s.name} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                <span>{s.name}</span>
                <span className="ml-auto pl-4 font-medium text-white">{fmtTip(s.points[hover.i].v, yFmt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      {legend === 'list' && (
        <div className="flex items-center justify-center gap-4 pt-1 text-[12px]">
          {series.map((s) => (
            <button key={s.name} onClick={() => setHidden((hd) => ({ ...hd, [s.name]: !hd[s.name] }))} className={`flex items-center gap-1.5 ${hidden[s.name] ? 'opacity-40' : ''}`}>
              <span className="w-3 h-[3px] rounded" style={{ background: s.color }} />
              {s.name}
            </button>
          ))}
        </div>
      )}
      {legend === 'table' && (
        <div className="mt-1 max-h-[78px] overflow-y-auto text-[12px]">
          <table className="w-full">
            <thead className="sticky top-0 bg-panel">
              <tr className="text-fg font-medium">
                <th className="text-left font-medium pl-6 py-0.5">Name</th>
                <th className="text-right font-medium w-16">Mean</th>
                <th className="text-right font-medium w-16">Max</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s) => (
                <tr key={s.name} onClick={() => setHidden((hd) => ({ ...hd, [s.name]: !hd[s.name] }))} className={`cursor-pointer border-t border-line/60 hover:bg-white/5 ${hidden[s.name] ? 'opacity-40' : ''}`}>
                  <td className="py-[3px]">
                    <span className="inline-block w-3 h-[3px] rounded mr-3 align-middle" style={{ background: s.color }} />
                    {s.name}
                  </td>
                  <td className="text-right">{s.mean.toPrecision(3)}</td>
                  <td className="text-right">{s.max.toPrecision(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const fmtTip = (v, f) => (f === 'money' ? '$' + Math.round(v).toLocaleString() : v.toFixed(1))

export function ChartPanel({ chart, from, to }) {
  return (
    <Panel title={chart.title} className="h-[300px]">
      <TimeSeries chart={chart} from={from} to={to} />
    </Panel>
  )
}
