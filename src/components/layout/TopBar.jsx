import { Fragment } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '../Brand.jsx'
import { Icons } from '../icons.jsx'
import { Dropdown, MenuItem, MenuDivider, MenuGroupLabel, Tooltip, cx } from '../ui.jsx'
import { useAppState } from '../../state/AppState.jsx'
import { breadcrumbsFor } from '../../lib/breadcrumbs.js'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

function Divider() {
  return <span className="mx-1 h-6 w-px shrink-0 bg-weak" aria-hidden="true" />
}

export default function TopBar() {
  const { menuOpen, setMenuOpen, menuDocked, setPaletteOpen, setChatOpen, chatOpen, notify, setShortcutsOpen } = useAppState()
  const location = useLocation()
  const navigate = useNavigate()
  const crumbs = breadcrumbsFor(location.pathname)
  const showBrandBlock = menuOpen && menuDocked

  return (
    <header className="flex h-[45px] shrink-0 items-center bg-canvas pr-2.5">
      {showBrandBlock ? (
        <div className="flex h-full w-[312px] shrink-0 items-center justify-between pr-[13px] pl-[3px]">
          <Link to="/" className="flex items-center gap-[10px] rounded px-0.5 text-[14px] font-medium text-text" aria-label="Home">
            <Logo size={24} />
            <span>Grafana</span>
          </Link>
          <Tooltip content="Close menu">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="focus-ring flex h-7 w-7 items-center justify-center rounded text-text transition-colors hover:bg-hover"
            >
              <Icons.times size={18} />
            </button>
          </Tooltip>
        </div>
      ) : (
        <div className="flex h-full shrink-0 items-center gap-1 pr-3 pl-[3px]">
          <Tooltip content="Open menu">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
              className="focus-ring flex h-8 items-center gap-2 rounded px-1 text-text hover:bg-hover"
            >
              <Logo size={24} />
              <Icons.chevronDown size={14} className="text-muted" />
            </button>
          </Tooltip>
        </div>
      )}

      <nav aria-label="Breadcrumbs" className="flex min-w-0 flex-1 items-center pl-[6px] text-[14px]">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <Fragment key={i}>
              {i > 0 && <Icons.chevronRight size={14} className="mx-[7px] shrink-0 text-muted" />}
              {last ? (
                <span className="truncate text-muted" aria-current="page">
                  {c.text}
                </span>
              ) : (
                <Link to={c.url} className="shrink-0 truncate font-medium text-text hover:underline">
                  {c.text}
                </Link>
              )}
            </Fragment>
          )
        })}
      </nav>

      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="mr-2 hidden h-[29px] w-[263px] items-center gap-2 rounded-md border border-medium bg-panel px-2 text-left text-[14px] text-disabled transition-colors hover:border-strong md:flex"
        >
          <Icons.search size={16} className="text-muted" />
          <span className="flex-1">Search...</span>
          <span className="text-[13px] text-muted">{isMac ? '⌘+k' : 'Ctrl+k'}</span>
        </button>
        <button
          type="button"
          aria-label="Search"
          onClick={() => setPaletteOpen(true)}
          className="flex h-8 w-8 items-center justify-center rounded text-text hover:bg-hover md:hidden"
        >
          <Icons.search size={16} />
        </button>

        <Dropdown
          align="right"
          panelClassName="w-56"
          trigger={({ toggle, open }) => (
            <Tooltip content="New">
              <button
                type="button"
                aria-label="New"
                onClick={toggle}
                className={cx('flex h-8 items-center gap-0.5 rounded px-1.5 text-text transition-colors hover:bg-hover', open && 'bg-hover')}
              >
                <Icons.plus size={18} />
                <Icons.chevronDown size={13} />
              </button>
            </Tooltip>
          )}
        >
          {({ close }) => (
            <>
              <MenuItem
                icon="dashboard"
                onClick={() => {
                  close()
                  notify('Sign in to create dashboards', 'info', 'Grafana Play is a read-only sandbox.')
                }}
              >
                New dashboard
              </MenuItem>
              <MenuItem
                icon="download"
                onClick={() => {
                  close()
                  notify('Sign in to import dashboards', 'info', 'Grafana Play is a read-only sandbox.')
                }}
              >
                Import dashboard
              </MenuItem>
              <MenuItem
                icon="alerts"
                onClick={() => {
                  close()
                  notify('Sign in to create alert rules', 'info', 'Grafana Play is a read-only sandbox.')
                }}
              >
                New alert rule
              </MenuItem>
            </>
          )}
        </Dropdown>

        <Divider />

        <Dropdown
          align="right"
          panelClassName="w-64"
          trigger={({ toggle, open }) => (
            <Tooltip content="Help">
              <button
                type="button"
                aria-label="Help"
                onClick={toggle}
                className={cx('flex h-8 w-8 items-center justify-center rounded text-text transition-colors hover:bg-hover', open && 'bg-hover')}
              >
                <Icons.help size={17} />
              </button>
            </Tooltip>
          )}
        >
          {({ close }) => (
            <>
              <MenuGroupLabel>Help</MenuGroupLabel>
              <MenuItem icon="book" onClick={() => (close(), window.open('https://grafana.com/docs/grafana/latest/', '_blank', 'noopener'))}>
                Documentation
              </MenuItem>
              <MenuItem icon="support" onClick={() => (close(), window.open('https://grafana.com/support/', '_blank', 'noopener'))}>
                Support
              </MenuItem>
              <MenuItem icon="community" onClick={() => (close(), window.open('https://community.grafana.com/', '_blank', 'noopener'))}>
                Community
              </MenuItem>
              <MenuItem
                icon="keyboard"
                shortcut="?"
                onClick={() => {
                  close()
                  setShortcutsOpen(true)
                }}
              >
                Keyboard shortcuts
              </MenuItem>
              <MenuDivider />
              <div className="px-3 py-1.5 text-[12px] text-muted">Grafana v12.4.0 (play sandbox)</div>
            </>
          )}
        </Dropdown>

        <Divider />

        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          className={cx('flex h-8 items-center gap-2 rounded px-2 text-[14px] font-medium text-text transition-colors hover:bg-hover', chatOpen && 'bg-hover')}
        >
          <Icons.chatSparkle size={20} />
          <span className="hidden lg:inline">Chat</span>
        </button>

        <Divider />

        <Dropdown
          align="right"
          panelClassName="w-72"
          trigger={({ toggle, open }) => (
            <button
              type="button"
              onClick={toggle}
              className={cx('flex h-8 items-center gap-2 rounded px-2 text-[14px] font-medium text-text transition-colors hover:bg-hover', open && 'bg-hover')}
            >
              <Icons.workspace size={20} />
              <span className="hidden lg:inline">Workspace</span>
            </button>
          )}
        >
          {({ close }) => (
            <>
              <MenuGroupLabel>Workspace</MenuGroupLabel>
              <div className="px-3 pb-2 text-[13px] text-muted">Collect dashboards, queries and notes for an investigation.</div>
              <MenuItem
                icon="dashboards"
                onClick={() => {
                  close()
                  navigate('/dashboards')
                }}
              >
                Browse dashboards
              </MenuItem>
              <MenuItem
                icon="explore"
                onClick={() => {
                  close()
                  navigate('/explore')
                }}
              >
                Open Explore
              </MenuItem>
              <MenuItem
                icon="plus"
                onClick={() => {
                  close()
                  notify('Sign in to create a workspace', 'info')
                }}
              >
                New workspace
              </MenuItem>
            </>
          )}
        </Dropdown>

        <Divider />

        <button
          type="button"
          onClick={() => notify('Sign in is disabled in this sandbox', 'info', 'You are browsing as an anonymous viewer.')}
          className="flex h-8 items-center rounded px-2 text-[14px] font-medium whitespace-nowrap text-text transition-colors hover:bg-hover"
        >
          Sign in
        </button>
      </div>
    </header>
  )
}
