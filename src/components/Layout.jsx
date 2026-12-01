import React, { useState } from 'react'
import {
  Star, LayoutGrid, FileText, Compass, ScanSearch, Sparkles, Bell, Brain, FlaskConical, Activity, Plug, Layers, Settings,
  ChevronDown, ChevronRight, X, Search, Plus, CircleHelp, Share2, Eye, PanelLeft, Menu, MessageSquarePlus, Briefcase,
  Download, ListTree, PanelRightClose,
} from 'lucide-react'
import { useOutside } from './TimePicker.jsx'

export const Logo = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-label="Grafana">
    <defs>
      <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f9d31a" /><stop offset="1" stopColor="#f05a28" /></linearGradient>
    </defs>
    <path d="M16 3l2.6 3.2 4-.9 1.4 3.9 4 1.3-.7 4.1 2.7 3.1-2.7 3.2.7 4.1-4 1.2-1.4 3.9-4-.9L16 29l-2.6-3.2-4 .9-1.4-3.9-4-1.2.7-4.1L2 13.5l2.7-3.1-.7-4.1 4-1.3 1.4-3.9 4 .9z" fill="url(#lg)" />
    <circle cx="16" cy="16" r="5.2" fill="#0b0c0e" />
    <circle cx="16" cy="16" r="3" fill="none" stroke="#f05a28" strokeWidth="2" />
  </svg>
)

const NAV = [
  { id: 'starred', label: 'Starred', icon: Star, children: ['Banking Executive Overview'] },
  { id: 'dashboards', label: 'Dashboards', icon: LayoutGrid, href: '#/dashboards', children: ['Playlists', 'Snapshots', 'Library panels', 'Shared dashboards', 'Reporting'] },
  { id: 'pages', label: 'Pages', icon: FileText, badge: 'New!' },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'drilldown', label: 'Drilldown', icon: ScanSearch, children: ['Metrics', 'Logs', 'Traces', 'Profiles'] },
  { id: 'ai', label: 'AI', icon: Sparkles, children: ['Assistant', 'Insights'] },
  { id: 'alerts', label: 'Alerts & IRM', icon: Bell, children: ['Alert rules', 'Contact points', 'Notification policies', 'Silences', 'Incidents', 'OnCall'] },
  { id: 'ml', label: 'Machine learning', icon: Brain, children: ['Forecasts', 'Outlier detection'] },
  { id: 'testing', label: 'Testing & synthetics', icon: FlaskConical, children: ['Synthetic Monitoring', 'k6 performance'] },
  { id: 'obs', label: 'Observability', icon: Activity, children: ['Application', 'Frontend', 'Kubernetes', 'Infrastructure'] },
  { id: 'conn', label: 'Connections', icon: Plug, children: ['Add new connection', 'Data sources'] },
  { id: 'apps', label: 'More apps', icon: Layers, children: ['Plugin catalog'] },
  { id: 'admin', label: 'Administration', icon: Settings, children: ['General', 'Plugins', 'Users and access'] },
]

export function Sidebar({ route, docked, onToggle, openIds, setOpenIds }) {
  const toggle = (id) => setOpenIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  return (
    <nav className="w-[316px] shrink-0 flex flex-col overflow-hidden" aria-label="Main navigation">
      <ul className="flex-1 overflow-y-auto px-1 pb-2 pt-1 space-y-[2px]">
        {NAV.map((n) => {
          const active = n.id === 'dashboards' && (route.startsWith('/dashboards') || route.startsWith('/d/'))
          const Icon = n.icon
          const open = openIds.includes(n.id)
          const Tag = n.href ? 'a' : 'button'
          return (
            <li key={n.id}>
              <div className={`group flex items-center h-8 rounded relative ${active ? 'bg-accent/[0.14] text-white' : 'hover:bg-white/10'}`}>
                {active && <span className="absolute left-0 top-1 bottom-1 w-[3px] rounded bg-accent" />}
                <Tag href={n.href} onClick={() => n.children && !n.href && toggle(n.id)} className="flex-1 flex items-center gap-2 pl-3 h-full text-left text-[14px] font-medium cursor-pointer">
                  <Icon size={16} className={active ? 'text-accent' : ''} />
                  <span>{n.label}</span>
                  {n.badge && (
                    <span className="ml-1 inline-flex items-center gap-1 text-[11px] font-medium text-link border border-link/60 rounded-full px-1.5 py-[1px]">
                      <Sparkles size={10} />{n.badge}
                    </span>
                  )}
                </Tag>
                {n.children && (
                  <button onClick={() => toggle(n.id)} className="w-8 h-full flex items-center justify-center" aria-label={`Expand ${n.label}`}>
                    <ChevronDown size={14} className={`transition-transform ${open ? '' : '-rotate-0'}`} style={{ transform: open ? 'rotate(180deg)' : 'none' }} />
                  </button>
                )}
              </div>
              {n.children && open && (
                <ul className="ml-[22px] pl-2 border-l border-line my-1">
                  {n.children.map((c) => (
                    <li key={c}>
                      <a
                        href={c === 'Banking Executive Overview' ? '#/d/banking-executive-overview' : '#/dashboards'}
                        className="block h-8 leading-8 px-3 rounded text-[13.5px] text-dim hover:text-white hover:bg-white/10"
                      >{c}</a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
      <div className="h-11 px-5 flex items-center border-t border-line/60">
        <button className="btn-icon -ml-2" onClick={onToggle} title={docked ? 'Undock menu' : 'Dock menu'}><PanelLeft size={16} /></button>
      </div>
    </nav>
  )
}

export function Header({ crumbs, menuOpen, onMenu }) {
  const [plusOpen, setPlusOpen] = useState(false)
  const plusRef = useOutside(() => setPlusOpen(false))
  return (
    <header className="h-[44px] shrink-0 flex items-center text-[14px]">
      <div className={`${menuOpen ? 'w-[316px]' : 'w-auto'} shrink-0 flex items-center pl-4 pr-3 gap-3`}>
        {!menuOpen && <button className="btn-icon -ml-2" onClick={onMenu} title="Open menu"><Menu size={18} /></button>}
        <a href="#/" className="flex items-center gap-3 font-medium text-white" title="Home"><Logo />{menuOpen && <span>Grafana</span>}</a>
        {menuOpen && (
          <button className="ml-auto btn-icon relative group" onClick={onMenu} aria-label="Close menu">
            <X size={16} />
            <span className="absolute left-1/2 -translate-x-1/2 top-9 hidden group-hover:block whitespace-nowrap bg-[#1f2128] border border-line rounded px-2 py-1 text-[12px] z-50">Close menu</span>
          </button>
        )}
      </div>
      <nav className="flex items-center gap-2 text-dim min-w-0 pl-1" aria-label="Breadcrumb">
        {crumbs.map((c, i) => (
          <React.Fragment key={c.label}>
            {i > 0 && <ChevronRight size={12} />}
            {c.href && i < crumbs.length - 1
              ? <a href={c.href} className="text-fg hover:underline truncate">{c.label}</a>
              : <span className={`truncate ${i === crumbs.length - 1 ? 'text-dim' : 'text-fg'}`}>{c.label}</span>}
          </React.Fragment>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-1 pr-4">
        <label className="relative w-[263px] mr-2">
          <Search size={14} className="absolute left-2.5 top-[10px] text-fg" />
          <input
            placeholder="Search..."
            className="w-full h-8 rounded border border-line bg-canvas pl-8 pr-14 outline-none focus:border-accent placeholder:text-fg/80"
            onKeyDown={(e) => e.key === 'Enter' && (location.hash = '#/dashboards')}
          />
          <span className="absolute right-2 top-[8px] text-[12px] text-dim">⌘+k</span>
        </label>
        <div className="relative" ref={plusRef}>
          <button className="h-8 px-2 flex items-center gap-1 hover:bg-white/10 rounded" onClick={() => setPlusOpen(!plusOpen)}><Plus size={16} /><ChevronDown size={12} /></button>
          {plusOpen && (
            <ul className="absolute right-0 top-9 z-50 w-48 bg-panel border border-line rounded shadow-xl py-1">
              {['New dashboard', 'Import dashboard', 'New alert rule'].map((x) => (
                <li key={x}><button className="w-full text-left px-3 h-8 hover:bg-white/10" onClick={() => { setPlusOpen(false); location.hash = '#/dashboards' }}>{x}</button></li>
              ))}
            </ul>
          )}
        </div>
        <span className="w-px h-5 bg-line mx-1" />
        <button className="btn-icon" aria-label="Help"><CircleHelp size={16} /></button>
        <span className="w-px h-5 bg-line mx-1" />
        <button className="h-8 px-2.5 flex items-center gap-2 hover:bg-white/10 rounded"><Sparkles size={15} className="text-[#b877d9]" />Chat</button>
        <span className="w-px h-5 bg-line mx-1" />
        <button className="h-8 px-2.5 flex items-center gap-2 hover:bg-white/10 rounded"><Briefcase size={15} className="text-[#b877d9]" />Workspace</button>
        <span className="w-px h-5 bg-line mx-1" />
        <button className="h-8 px-2.5 hover:bg-white/10 rounded font-medium text-white">Sign in</button>
      </div>
    </header>
  )
}

export function ShareViewing() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const ref = useOutside(() => setOpen(false))
  return (
    <div className="flex items-center gap-2" ref={ref}>
      <div className="flex relative">
        <button
          className="h-8 w-8 border border-line bg-panel rounded-l hover:bg-white/5 flex items-center justify-center"
          title="Copy link"
          onClick={() => { navigator.clipboard?.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 1500) }}
        ><Share2 size={14} /></button>
        <button className="h-8 w-8 border border-l-0 border-line bg-panel rounded-r hover:bg-white/5 flex items-center justify-center" onClick={() => setOpen(!open)}><ChevronDown size={14} /></button>
        {copied && <span className="absolute top-9 left-0 text-[12px] bg-[#1f2128] border border-line rounded px-2 py-1 z-50 whitespace-nowrap">Link copied</span>}
        {open && (
          <ul className="absolute right-0 top-9 z-50 w-44 bg-panel border border-line rounded shadow-xl py-1">
            {['Share externally', 'Export as JSON', 'Export as PDF'].map((x) => (
              <li key={x}><button className="w-full text-left px-3 h-8 hover:bg-white/10" onClick={() => setOpen(false)}>{x}</button></li>
            ))}
          </ul>
        )}
      </div>
      <button className="h-8 px-3 border border-line bg-panel rounded hover:bg-white/5 flex items-center gap-2 font-medium text-white"><Eye size={14} />Viewing<ChevronDown size={14} /></button>
    </div>
  )
}

export function RightRail() {
  return (
    <aside className="w-[42px] shrink-0 self-start sticky top-0 mt-2 border border-line rounded-[10px] bg-page/60 py-2 hidden md:flex flex-col items-center gap-1">
      <button className="btn-icon" title="Export"><Download size={16} /></button>
      <button className="btn-icon" title="Outline"><ListTree size={16} /></button>
      <span className="w-5 h-px bg-line my-1" />
      <button className="btn-icon" title="Collapse"><PanelRightClose size={16} /></button>
    </aside>
  )
}
