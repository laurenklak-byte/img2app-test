import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatValue } from '../../lib/format.js'
import { alpha, resolveColor } from '../../lib/color.js'
import { thresholdColor } from '../../lib/panelData.js'
import { measureText } from '../charts/chartUtils.js'
import { DASHBOARDS, FEATURED_UIDS, getDashboard, getFolder, dashboardUrl } from '../../data/dashboards.js'
import { useAppState } from '../../state/AppState.jsx'
import { Icons } from '../icons.jsx'
import { cx } from '../ui.jsx'

// ---------------------------------------------------------------------------
// Minimal, safe markdown: headings, paragraphs, lists, **bold**, *em*, `code`, [links](url)

function inline(text, keyBase) {
  const out = []
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let m
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const tok = m[0]
    const key = `${keyBase}-${k++}`
    if (tok.startsWith('**')) out.push(<strong key={key}>{tok.slice(2, -2)}</strong>)
    else if (tok.startsWith('`')) out.push(<code key={key}>{tok.slice(1, -1)}</code>)
    else if (tok.startsWith('[')) {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      const href = lm[2]
      const safe = /^(https?:|\/)/.test(href) ? href : '#'
      out.push(
        safe.startsWith('/') ? (
          <Link key={key} to={safe}>
            {lm[1]}
          </Link>
        ) : (
          <a key={key} href={safe} target="_blank" rel="noreferrer">
            {lm[1]}
          </a>
        ),
      )
    } else out.push(<em key={key}>{tok.slice(1, -1)}</em>)
    last = m.index + tok.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function Markdown({ source }) {
  const blocks = source.split(/\n\s*\n/)
  return (
    <div className="markdown">
      {blocks.map((b, i) => {
        const t = b.trim()
        const h = t.match(/^(#{1,3})\s+(.*)$/)
        if (h) {
          const Tag = `h${h[1].length}`
          return <Tag key={i}>{inline(h[2], i)}</Tag>
        }
        if (/^[-*]\s/.test(t)) {
          return (
            <ul key={i}>
              {t.split('\n').map((l, j) => (
                <li key={j}>{inline(l.replace(/^[-*]\s/, ''), `${i}-${j}`)}</li>
              ))}
            </ul>
          )
        }
        return (
          <p key={i}>
            {t.split('\n').map((l, j, arr) => (
              <Fragment key={j}>
                {inline(l, `${i}-${j}`)}
                {j < arr.length - 1 && <br />}
              </Fragment>
            ))}
          </p>
        )
      })}
    </div>
  )
}

export function TextPanel({ panel }) {
  return (
    <div className="scrollbar-thin h-full overflow-auto px-[8px] pt-[9px] text-[14px] leading-[1.5] text-text">
      <Markdown source={panel.content || ''} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Gauge

function polar(cx, cy, r, deg) {
  const a = ((deg - 90) * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}

function arc(cx, cy, r, a0, a1) {
  const [x0, y0] = polar(cx, cy, r, a0)
  const [x1, y1] = polar(cx, cy, r, a1)
  const large = a1 - a0 > 180 ? 1 : 0
  return `M${x0},${y0}A${r},${r} 0 ${large} 1 ${x1},${y1}`
}

export function GaugePanel({ panel, width, height, data }) {
  const fc = panel.fieldConfig || {}
  const items = data.items || []
  const n = items.length || 1
  const cellW = width / n
  return (
    <div className="flex h-full w-full">
      {items.map((it) => {
        const min = fc.min ?? 0
        const max = fc.max ?? 100
        const size = Math.min(cellW, height * 1.15)
        const r = size * 0.4
        const thick = Math.max(6, r * 0.2)
        const cxp = cellW / 2
        const cyp = height / 2 + r * 0.18
        const sweep = 240
        const start = -sweep / 2
        const frac = Math.max(0, Math.min(1, ((it.value ?? min) - min) / (max - min || 1)))
        const valAngle = start + sweep * frac
        const th = fc.thresholds || [{ value: null, color: it.color }]
        const bands = th.map((s, i) => {
          const from = s.value == null ? min : s.value
          const to = th[i + 1]?.value ?? max
          const a0 = start + sweep * Math.max(0, Math.min(1, (from - min) / (max - min || 1)))
          const a1 = start + sweep * Math.max(0, Math.min(1, (to - min) / (max - min || 1)))
          return { a0, a1, color: resolveColor(s.color) }
        })
        const text = formatValue(it.value, data.unit, fc.decimals)
        const fs = Math.min(r * 0.62, ((r * 1.5) / Math.max(1, measureText(text, 100, 500))) * 100)
        return (
          <svg key={it.name} width={cellW} height={height} className="block">
            <path d={arc(cxp, cyp, r, start, start + sweep)} stroke="rgba(204,204,220,0.08)" strokeWidth={thick} fill="none" strokeLinecap="butt" />
            {bands.map((b, i) => b.a1 > b.a0 && <path key={i} d={arc(cxp, cyp, r + thick * 0.85, b.a0, b.a1)} stroke={b.color} strokeWidth={Math.max(2, thick * 0.22)} fill="none" />)}
            {frac > 0 && <path d={arc(cxp, cyp, r, start, valAngle)} stroke={it.color} strokeWidth={thick} fill="none" />}
            <text x={cxp} y={cyp + fs * 0.05} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={500} fill={it.color}>
              {text}
            </text>
            {n > 1 && (
              <text x={cxp} y={cyp + r * 0.75} textAnchor="middle" fontSize={13} fill="#c2c7ce">
                {it.name}
              </text>
            )}
          </svg>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Bar gauge

export function BarGauge({ value, max, min = 0, color, gradient, height = 24, unfilled = '#212329' }) {
  const frac = Math.max(0, Math.min(1, (value - min) / (max - min || 1)))
  return (
    <div className="relative w-full overflow-hidden rounded-[2px]" style={{ height, background: unfilled }}>
      <div
        className="absolute top-0 bottom-0 left-0 rounded-[2px]"
        style={{ width: `${frac * 100}%`, background: gradient || `linear-gradient(90deg, ${alpha(color, 0.55)}, ${color})` }}
      />
    </div>
  )
}

export function BarGaugePanel({ panel, width, height, data }) {
  const fc = panel.fieldConfig || {}
  const items = data.items || []
  const max = fc.max ?? Math.max(...items.map((i) => i.value ?? 0)) * 1.1
  const rowH = Math.max(28, Math.min(54, (height - 8) / Math.max(1, items.length)))
  return (
    <div className="flex h-full flex-col justify-center gap-[6px] px-[8px] pb-1">
      {items.map((it) => (
        <div key={it.name} style={{ height: rowH - 6 }} className="flex flex-col justify-center">
          <div className="mb-[3px] flex items-baseline justify-between text-[13px]">
            <span className="truncate text-text">{it.name}</span>
            <span className="ml-2 font-medium tabular-nums" style={{ color: fc.thresholds ? thresholdColor(it.value, fc) : it.color }}>
              {formatValue(it.value, data.unit, fc.decimals)}
            </span>
          </div>
          <BarGauge value={it.value ?? 0} max={max} min={fc.min ?? 0} color={it.color} height={Math.max(8, rowH - 30)} />
        </div>
      ))}
      {width < 0 && null}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Table

export function TablePanel({ panel, data }) {
  const fc = panel.fieldConfig || {}
  const [sort, setSort] = useState({ key: null, dir: 'desc' })
  const rows = useMemo(() => {
    const r = [...(data.rows || [])]
    if (sort.key) r.sort((a, b) => (sort.dir === 'asc' ? 1 : -1) * (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0))
    return r
  }, [data.rows, sort])
  const cols = [{ key: 'name', label: 'Name' }, ...(data.calcs || []).map((c) => ({ key: c, label: c[0].toUpperCase() + c.slice(1), numeric: true }))]
  const toggle = (key) => setSort((s) => (s.key === key ? (s.dir === 'desc' ? { key, dir: 'asc' } : { key: null, dir: 'desc' }) : { key, dir: 'desc' }))
  return (
    <div className="scrollbar-thin h-full overflow-auto">
      <table className="w-full border-collapse text-[14px]">
        <thead className="sticky top-0 z-10 bg-[#181b1f]">
          <tr className="h-[36px]">
            {cols.map((c) => (
              <th key={c.key} className={cx('border-b border-weak px-3 font-medium text-strong-text', c.numeric ? 'text-right' : 'text-left')}>
                <button type="button" onClick={() => toggle(c.key)} className="inline-flex items-center gap-1 hover:text-white">
                  {c.label}
                  {sort.key === c.key && (sort.dir === 'desc' ? <Icons.chevronDown size={14} /> : <Icons.chevronUp size={14} />)}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="h-[36px] border-b border-weak hover:bg-hover/40">
              {cols.map((c) => (
                <td key={c.key} className={cx('px-3 text-text', c.numeric && 'text-right tabular-nums')}>
                  {c.numeric ? formatValue(r[c.key], data.unit, fc.decimals) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Dashboard list

export function DashListPanel({ panel }) {
  const { recent, starred, toggleStar } = useAppState()
  const mode = panel.options?.mode || 'featured'
  const uids = mode === 'recent' ? recent : FEATURED_UIDS
  const items = uids.map((u) => getDashboard(u)).filter(Boolean)
  if (!items.length) return <div className="px-3 py-4 text-[14px] text-muted">{mode === 'recent' ? 'No recently viewed dashboards' : 'No dashboards'}</div>
  return (
    <ul className="scrollbar-thin h-full overflow-auto px-[8px] pb-2">
      {items.map((d) => {
        const isStar = starred.includes(d.uid)
        return (
          <li key={d.uid} className="group flex h-[34px] items-center gap-2 rounded px-2 hover:bg-hover/50">
            <Icons.dashboard size={15} className="shrink-0 text-muted" />
            <Link to={dashboardUrl(d)} className="min-w-0 flex-1 truncate text-[14px] text-text hover:text-strong-text hover:underline">
              {d.title}
            </Link>
            <span className="hidden truncate text-[12px] text-muted sm:inline">{getFolder(d.folderUid)?.title}</span>
            <button
              type="button"
              aria-label={isStar ? 'Unstar dashboard' : 'Star dashboard'}
              onClick={() => toggleStar(d.uid)}
              className={cx('rounded p-1 transition-colors hover:bg-hover', isStar ? 'text-[#f5b73d]' : 'text-muted opacity-0 group-hover:opacity-100 focus:opacity-100')}
            >
              {isStar ? <Icons.starFilled size={14} /> : <Icons.star size={14} />}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export { DASHBOARDS }
