import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { NAV, activeNavId } from '../../data/nav.js'
import { getDashboard, dashboardUrl } from '../../data/dashboards.js'
import { Icons } from '../icons.jsx'
import { Badge, Tooltip, cx } from '../ui.jsx'
import { Logo } from '../Brand.jsx'
import { useAppState } from '../../state/AppState.jsx'

function NavItem({ node, active, activeChildUrl, expanded, onToggle, onNavigate, starred }) {
  const IconC = Icons[node.icon] || Icons.dashboard
  const children = node.dynamic === 'starred' ? starred : node.children
  const hasChildren = node.dynamic === 'starred' || (node.children && node.children.length > 0)
  return (
    <li>
      <div className="flex items-center pr-[10px]">
        <Link
          to={node.url}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={cx(
            'group flex h-8 min-w-0 flex-1 items-center gap-[12px] rounded-r-[6px] pr-2 pl-[4px] text-[14px] transition-colors',
            active ? 'bg-accent-bg font-medium text-accent' : 'text-muted hover:bg-hover/60 hover:text-text',
          )}
        >
          <IconC size={17} className="shrink-0" />
          <span className="truncate">{node.text}</span>
          {node.badge && (
            <Badge color="blue" icon="rocket">
              {node.badge}
            </Badge>
          )}
        </Link>
        {hasChildren ? (
          <button
            type="button"
            aria-label={`${expanded ? 'Collapse' : 'Expand'} section ${node.text}`}
            aria-expanded={expanded}
            onClick={onToggle}
            className="ml-[3px] flex h-7 w-6 shrink-0 items-center justify-center rounded text-text transition-colors hover:bg-hover"
          >
            <Icons.chevronDown size={15} className={cx('transition-transform', expanded && 'rotate-180')} />
          </button>
        ) : (
          <span className="ml-[3px] w-6 shrink-0" />
        )}
      </div>
      {expanded && hasChildren && (
        <ul className="mt-0.5 mb-1">
          {children.length === 0 && <li className="py-1.5 pl-[33px] text-[14px] text-disabled italic">No starred dashboards</li>}
          {children.map((c) => {
            const childActive = activeChildUrl === c.url
            return (
              <li key={c.id || c.url} className="pr-[37px]">
                <Link
                  to={c.url}
                  onClick={onNavigate}
                  className={cx(
                    'flex h-8 items-center rounded-r-[6px] pl-[33px] text-[14px] transition-colors',
                    childActive ? 'bg-accent-bg font-medium text-accent' : 'text-muted hover:bg-hover/60 hover:text-text',
                  )}
                >
                  <span className="truncate">{c.text}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </li>
  )
}

export default function MegaMenu({ overlay = false }) {
  const { menuDocked, setMenuDocked, setMenuOpen, starred } = useAppState()
  const location = useLocation()
  const active = activeNavId(location.pathname)
  const [expanded, setExpanded] = useState(() => new Set())
  const ref = useRef(null)

  // auto-expand the section that owns the current sub page
  useEffect(() => {
    const m = location.pathname.match(/^\/section\/([^/]+)\/.+/)
    if (m) setExpanded((prev) => (prev.has(m[1]) ? prev : new Set(prev).add(m[1])))
    if (location.pathname.startsWith('/dashboards/recently-deleted')) setExpanded((prev) => new Set(prev).add('dashboards'))
  }, [location.pathname])

  useEffect(() => {
    if (!overlay) return
    const h = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setMenuOpen(false)
    }
    const esc = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('mousedown', h)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', h)
      document.removeEventListener('keydown', esc)
    }
  }, [overlay, setMenuOpen])

  const starredItems = starred
    .map((uid) => getDashboard(uid))
    .filter(Boolean)
    .map((d) => ({ id: d.uid, text: d.title, url: dashboardUrl(d) }))

  const toggle = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const onNavigate = () => {
    if (overlay) setMenuOpen(false)
  }

  const activeChildUrl = location.pathname

  const body = (
    <nav aria-label="Main menu" className="flex h-full flex-col">
      {overlay && (
        <div className="flex h-[45px] shrink-0 items-center justify-between pr-[13px] pl-[3px]">
          <Link to="/" onClick={onNavigate} className="flex items-center gap-[10px] text-[14px] font-medium text-text">
            <Logo size={24} />
            Grafana
          </Link>
          <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} className="flex h-7 w-7 items-center justify-center rounded text-text hover:bg-hover">
            <Icons.times size={18} />
          </button>
        </div>
      )}
      <ul className="scrollbar-thin min-h-0 flex-1 overflow-y-auto pt-[7px] pb-2">
        {NAV.map((node) => (
          <NavItem
            key={node.id}
            node={node}
            active={active === node.id && !(node.children || []).some((c) => c.url === activeChildUrl)}
            activeChildUrl={activeChildUrl}
            expanded={expanded.has(node.id)}
            onToggle={() => toggle(node.id)}
            onNavigate={onNavigate}
            starred={starredItems}
          />
        ))}
      </ul>
      <div className="flex h-[30px] shrink-0 items-center justify-end border-t border-weak pr-[22px]">
        <Tooltip content={menuDocked ? 'Undock menu' : 'Dock menu'} placement="top">
          <button
            type="button"
            aria-label={menuDocked ? 'Undock menu' : 'Dock menu'}
            onClick={() => setMenuDocked(!menuDocked)}
            className="mt-[8px] flex h-6 w-6 items-center justify-center rounded text-muted transition-colors hover:bg-hover hover:text-text"
          >
            <Icons.dock size={16} />
          </button>
        </Tooltip>
      </div>
    </nav>
  )

  if (overlay) {
    return (
      <div className="fixed inset-0 z-[700] bg-black/40">
        <div ref={ref} className="animate-fade-in h-full w-[312px] max-w-[85vw] border-r border-weak bg-canvas shadow-[8px_0_32px_rgba(1,4,9,0.6)]">
          {body}
        </div>
      </div>
    )
  }

  return <aside className="hidden w-[312px] shrink-0 bg-canvas md:block">{body}</aside>
}
