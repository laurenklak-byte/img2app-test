import { useMemo } from 'react'
import { formatParts } from '../../lib/format.js'
import { adjust, alpha } from '../../lib/color.js'
import { measureText } from '../charts/chartUtils.js'

// Gradient stops sampled from the reference (120deg, dark → light).
const GRADIENTS = {
  '#70b95d': ['#45913a', '#69af4b'],
  '#5586f0': ['#203be8', '#3e91ee'],
  '#a35ad1': ['#9c2dc2', '#9356cf'],
}

function gradientFor(color) {
  return GRADIENTS[color] || [adjust(color, { darken: 15, spin: 8 }), adjust(color, { darken: 3, spin: -8 })]
}

function Sparkline({ width, height, spark, range, sparkRange, mode, color }) {
  const d = useMemo(() => {
    if (!spark || !spark.times.length) return null
    const vals = spark.values.filter((v) => v != null)
    if (!vals.length) return null
    let lo = sparkRange ? sparkRange[0] : Math.min(...vals)
    let hi = sparkRange ? sparkRange[1] : Math.max(...vals)
    if (hi === lo) {
      hi = lo + 1
      lo = lo - 1
    }
    const span = range.to - range.from || 1
    const pts = []
    for (let i = 0; i < spark.times.length; i++) {
      const v = spark.values[i]
      if (v == null) continue
      const x = ((spark.times[i] - range.from) / span) * width
      const y = height - ((v - lo) / (hi - lo)) * height
      pts.push([x, Math.max(0.5, Math.min(height, y))])
    }
    if (pts.length < 2) return null
    const line = 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L')
    const area = `${line}L${pts[pts.length - 1][0].toFixed(1)},${height}L${pts[0][0].toFixed(1)},${height}Z`
    return { line, area }
  }, [spark, width, height, range.from, range.to, sparkRange])
  if (!d) return null
  const onBg = mode === 'background' || mode === 'background-gradient'
  return (
    <svg width={width} height={height} className="absolute bottom-0 left-0 block" aria-hidden="true">
      <path d={d.area} fill={onBg ? 'rgba(255,255,255,0.4)' : alpha(color, 0.18)} />
      <path d={d.line} fill="none" stroke={onBg ? 'rgba(255,255,255,0.55)' : color} strokeWidth={1} />
    </svg>
  )
}

export default function StatPanel({ panel, width, height, data, range }) {
  const opts = panel.options || {}
  const fc = panel.fieldConfig || {}
  const mode = opts.colorMode || 'value'
  const graph = (opts.graphMode || 'area') !== 'none'
  const parts = formatParts(data.value, data.unit, fc.decimals)
  const color = data.color

  // Font size: fit the width, capped by available height (less room when a sparkline is shown).
  const main = `${parts.prefix}${parts.text}`
  const suffix = parts.suffix
  const measured = measureText(main, 100, 500) + measureText(suffix, 70, 500)
  const byWidth = (width * 0.7) / (measured / 100)
  const byHeight = graph ? height * 0.46 : height * 0.66
  const fontSize = Math.max(12, Math.min(byWidth, byHeight))

  let background
  if (mode === 'background') background = color
  else if (mode === 'background-gradient') {
    const [a, b] = gradientFor(color)
    background = `linear-gradient(120deg, ${a}, ${b})`
  }
  const valueColor = mode === 'background' || mode === 'background-gradient' ? '#ffffff' : mode === 'none' ? '#c2c7ce' : color
  const sparkH = Math.round(height * 0.7)

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background }}>
      {graph && <Sparkline width={width} height={sparkH} spark={data.spark} range={range} sparkRange={opts.sparklineRange} mode={mode} color={color} />}
      <div className="absolute inset-0 flex items-center justify-center px-1">
        <span className="relative leading-none font-medium tracking-[-0.01em] whitespace-nowrap tabular-nums" style={{ fontSize, color: valueColor }}>
          {main}
          {suffix && <span style={{ fontSize: '0.7em' }}>{suffix}</span>}
        </span>
      </div>
    </div>
  )
}
