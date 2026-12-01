import React, { useMemo, useState } from 'react'
import { ChevronRight, ChevronDown, Folder, FolderOpen, Users, Star, LayoutGrid, Search, X, ExternalLink, List, Sparkles, Tag, User } from 'lucide-react'
import { useOutside } from './TimePicker.jsx'

const D = (title, tags = []) => ({ title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), tags })
export const FOLDERS = [
  { id: 'assistant', name: 'Assistant Dashboards', sparkle: true, items: [D('Assistant Usage', ['ai']), D('Prompt Latency', ['ai'])] },
  { id: 'banking', name: 'banking', items: [D('Banking Executive Overview', ['banking', 'executive']), D('Banking Payments & Transfers', ['banking', 'payments']), D('Banking Lending & Risk', ['banking', 'risk']), D('Banking Customer Support', ['banking', 'support'])] },
  { id: 'banking-fe', name: 'Banking Frontend O11y Alerts', items: [D('Frontend Error Budget', ['banking', 'frontend']), D('Web Vitals', ['frontend'])] },
  { id: 'examples', name: 'Examples', items: [D('Grafana Play Home', ['demo'])] },
  { id: 'k8s', name: 'Kubernetes', items: [D('Cluster Overview', ['kubernetes']), D('Pod Resources', ['kubernetes']), D('Node Health', ['kubernetes', 'infra'])] },
  { id: 'loki', name: 'Loki & Logs', items: [D('Log Volume', ['logs']), D('Error Explorer', ['logs'])] },
  { id: 'synthetics', name: 'Synthetic Monitoring', items: [D('Probe Availability', ['synthetics']), D('Check Latency', ['synthetics'])] },
]
const VIRTUAL = [
  { id: 'shared', name: 'Shared with me', icon: Users, empty: 'Nothing has been shared with you yet' },
  { id: 'team', name: 'My team folders', icon: Users, empty: 'You are not a member of any team folder' },
  { id: 'starredf', name: 'Starred folders', icon: Star, empty: 'No starred folders' },
]
const ALL_TAGS = [...new Set(FOLDERS.flatMap((f) => f.items.flatMap((i) => i.tags)))].sort()

const Check = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-2 text-[12px] font-medium cursor-pointer select-none">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 accent-accent bg-field" />{label}
  </label>
)

function TagFilter({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useOutside(() => setOpen(false))
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="field h-8 w-[165px] flex items-center gap-2 !px-2.5"><Tag size={13} className="text-dim" /><span className={`flex-1 text-left ${value ? 'text-white' : 'text-dim'}`}>{value || 'Filter by tag'}</span><ChevronDown size={13} /></button>
      {open && (
        <ul className="absolute z-40 top-9 left-0 w-full max-h-60 overflow-y-auto bg-panel border border-line rounded shadow-xl py-1">
          {value && <li><button className="w-full text-left px-3 h-8 text-link hover:bg-white/10" onClick={() => { onChange(''); setOpen(false) }}>Clear filter</button></li>}
          {ALL_TAGS.map((t) => <li key={t}><button className={`w-full text-left px-3 h-8 hover:bg-white/10 ${t === value ? 'bg-white/10' : ''}`} onClick={() => { onChange(t); setOpen(false) }}>{t}</button></li>)}
        </ul>
      )}
    </div>
  )
}

export default function Dashboards({ recent, clearRecent, stars, toggleStar }) {
  const [banner, setBanner] = useState(true)
  const [recentOpen, setRecentOpen] = useState(true)
  const [expanded, setExpanded] = useState([])
  const [q, setQ] = useState('')
  const [tag, setTag] = useState('')
  const [onlyStar, setOnlyStar] = useState(false)
  const [mine, setMine] = useState(false)
  const [owner, setOwner] = useState(false)
  const [view, setView] = useState('folder')
  const [sort, setSort] = useState('az')
  const toggle = (id) => setExpanded((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]))

  const filtering = q || tag || onlyStar || mine
  const match = (i) =>
    (!q || i.title.toLowerCase().includes(q.toLowerCase())) && (!tag || i.tags.includes(tag)) && (!onlyStar || stars.includes(i.slug)) && (!mine || false)
  const sorter = (a, b) => (sort === 'az' ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title))

  const folders = useMemo(() => {
    return FOLDERS
      .map((f) => ({ ...f, shown: f.items.filter(match).sort(sorter) }))
      .filter((f) => (filtering ? f.shown.length || (q && f.name.toLowerCase().includes(q.toLowerCase()) && !tag && !onlyStar && !mine) : true))
      .sort((a, b) => sorter({ title: a.name }, { title: b.name }))
  }, [q, tag, onlyStar, mine, sort, stars])
  const flat = useMemo(() => FOLDERS.flatMap((f) => f.items.filter(match).map((i) => ({ ...i, folder: f.name }))).sort(sorter), [q, tag, onlyStar, mine, sort, stars])

  const DashRow = ({ i, folder, indent }) => (
    <div className="flex items-center h-9 hover:bg-white/5 border-t border-line/40" style={{ paddingLeft: indent }}>
      <LayoutGrid size={14} className="text-dim mr-3 shrink-0" />
      <a href={`#/d/${i.slug}`} className="hover:underline hover:text-white truncate">{i.title}</a>
      {folder && <span className="ml-3 text-dim text-[12px] flex items-center gap-1"><Folder size={12} />{folder}</span>}
      <button className="ml-3 text-dim hover:text-[#fade2a]" onClick={() => toggleStar(i.slug)} title="Star">
        <Star size={13} fill={stars.includes(i.slug) ? '#fade2a' : 'none'} className={stars.includes(i.slug) ? 'text-[#fade2a]' : ''} />
      </button>
      <div className="ml-auto w-[40%] flex gap-1.5 pr-3">{i.tags.map((t) => (
        <button key={t} onClick={() => setTag(t)} className="text-[11px] px-2 h-5 rounded-sm text-white" style={{ background: `hsl(${(t.length * 47) % 360} 45% 38%)` }}>{t}</button>
      ))}</div>
    </div>
  )

  return (
    <div className="p-4 pt-3 max-w-[1500px]">
      {banner && (
        <div className="border border-line rounded-lg bg-panel/70 mb-6 p-2.5 pr-12 flex gap-4 items-center relative">
          <div className="w-[240px] h-[128px] rounded bg-black grid grid-cols-6 grid-rows-4 gap-[3px] p-[3px] shrink-0">
            {[['#7c3aed', 2], ['#3b82f6', 1], ['#f59e0b', 1], ['#a855f7', 1], ['#22c55e', 1], ['#06b6d4', 1]].map(([c, s], i) => <div key={i} style={{ background: c, gridColumn: `span ${s}` }} className="rounded-[2px]" />)}
            <div className="col-span-3 row-span-2 rounded-[2px] bg-[#1f4e79]" /><div className="col-span-3 row-span-2 rounded-[2px] bg-[#0f2a1a] border border-[#2d7a45]" />
          </div>
          <div>
            <div className="font-semibold text-white text-[15px] mb-3">Your Data Deserves Better Than a Spreadsheet</div>
            <p className="text-[14px] mb-3 max-w-[900px]">Metrics, logs, traces, and more, all in one place, all in real time. Grafana Dashboards turn your data into answers you can actually see.</p>
            <a href="#/" className="inline-flex items-center gap-2 h-8 px-3 rounded bg-[#26282e] hover:bg-[#33363d] text-white font-medium border border-line">Create free account <ExternalLink size={13} /></a>
          </div>
          <button className="absolute top-3 right-3 text-fg hover:text-white" onClick={() => setBanner(false)} aria-label="Dismiss"><X size={14} /></button>
        </div>
      )}
      <div className="border border-line rounded-lg p-4 bg-page">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded bg-panel border border-line flex items-center justify-center text-accent"><LayoutGrid size={18} /></div>
          <h1 className="text-[24px] font-medium text-white flex-1">Dashboards</h1>
          <button className="h-8 px-3 rounded bg-[#26282e] border border-line hover:bg-[#33363d] text-white font-medium">Recently deleted</button>
        </div>
        <p className="mb-5 text-[14px]">Create and manage dashboards to visualize your data</p>

        <div className="mb-4">
          <div className="flex items-center justify-between">
            <button className="flex items-center gap-2 text-[14px]" onClick={() => setRecentOpen(!recentOpen)}>{recentOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}Recently viewed</button>
            {recent.length > 0 && <button className="flex items-center gap-1.5 text-[13px] hover:text-white" onClick={clearRecent}><X size={11} />Clear history</button>}
          </div>
          {recentOpen && (
            <div className="flex flex-wrap gap-3 mt-3">
              {recent.length === 0 && <span className="text-dim text-[13px]">No recently viewed dashboards</span>}
              {recent.map((r) => (
                <a key={r.slug} href={`#/d/${r.slug}`} className="w-[218px] border border-line rounded bg-panel hover:bg-white/5 px-4 py-3">
                  <div className="text-white text-[14px] mb-2.5 truncate">{r.title}</div>
                  <div className="text-dim text-[12px] flex items-center gap-1.5"><Folder size={12} />{r.folder}</div>
                </a>
              ))}
            </div>
          )}
        </div>

        <label className="relative block mb-3">
          <Search size={14} className="absolute left-3 top-[10px] text-fg" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for dashboards and folders" className="field w-full pl-9 !h-8" />
          {q && <button className="absolute right-3 top-[9px]" onClick={() => setQ('')}><X size={14} /></button>}
        </label>
        <div className="flex items-center gap-3 mb-3 flex-wrap">
          <TagFilter value={tag} onChange={setTag} />
          <button onClick={() => setOwner(!owner)} className={`field h-8 w-[180px] flex items-center gap-2 !px-2.5 ${owner ? '!border-accent' : ''}`}><User size={13} className="text-[#f2495c]" /><span className="flex-1 text-left text-dim">Filter by owner</span><ChevronDown size={13} /></button>
          <Check label="Include panels" checked={false} onChange={() => {}} />
          <Check label="Starred" checked={onlyStar} onChange={setOnlyStar} />
          <Check label="Created by me" checked={mine} onChange={setMine} />
          <div className="ml-auto flex items-center gap-3">
            <div className="flex">
              <button onClick={() => setView('folder')} className={`h-8 w-9 border border-fieldline rounded-l flex items-center justify-center ${view === 'folder' ? 'bg-white/10 text-accent' : ''}`}><Folder size={14} /></button>
              <button onClick={() => setView('list')} className={`h-8 w-9 border border-l-0 border-fieldline rounded-r flex items-center justify-center ${view === 'list' ? 'bg-white/10 text-accent' : ''}`}><List size={14} /></button>
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="field h-8 w-[240px]">
              <option value="az">Alphabetically (A–Z)</option>
              <option value="za">Alphabetically (Z–A)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_40%] h-9 items-center font-medium text-white pl-9 border-b border-line text-[14px]"><span>Name</span><span>Tags</span></div>
        <div className="max-h-[520px] overflow-y-auto">
          {view === 'folder' && !filtering && VIRTUAL.map((v) => (
            <div key={v.id}>
              <button onClick={() => toggle(v.id)} className="w-full flex items-center h-9 pl-3 hover:bg-white/5 gap-3 text-left">
                {expanded.includes(v.id) ? <ChevronDown size={13} /> : <ChevronRight size={13} />}<v.icon size={14} className="text-dim" />{v.name}
              </button>
              {expanded.includes(v.id) && (v.id === 'starredf' ? <div className="pl-14 h-9 leading-9 text-dim border-t border-line/40">{v.empty}</div> : <div className="pl-14 h-9 leading-9 text-dim border-t border-line/40">{v.empty}</div>)}
            </div>
          ))}
          {view === 'folder' && folders.map((f) => {
            const open = filtering || expanded.includes(f.id)
            return (
              <div key={f.id}>
                <button onClick={() => toggle(f.id)} className="w-full flex items-center h-9 pl-3 hover:bg-white/5 gap-3 text-left">
                  {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  {open ? <FolderOpen size={14} className="text-dim" /> : <Folder size={14} className="text-dim" />}
                  <span className="text-white">{f.name}</span>{f.sparkle && <Sparkles size={13} className="text-[#fade2a]" />}
                </button>
                {open && f.shown.map((i) => <DashRow key={i.slug} i={i} indent={44} />)}
              </div>
            )
          })}
          {view === 'list' && flat.map((i) => <DashRow key={i.slug} i={i} folder={i.folder} indent={12} />)}
          {((view === 'folder' && filtering && !folders.length) || (view === 'list' && !flat.length)) && <div className="py-10 text-center text-dim">No results found for your query</div>}
        </div>
      </div>
    </div>
  )
}
