import { useNavigate, useSearchParams } from 'react-router-dom'
import { REFRESH_INTERVALS } from '../../state/useTimeRange.js'
import { Icons } from '../icons.jsx'
import { Dropdown, MenuItem, MenuDivider, MenuGroupLabel, ToolbarGroup, ToolbarButton, Tooltip, cx } from '../ui.jsx'
import { useAppState } from '../../state/AppState.jsx'
import { copyText } from '../../lib/storage.js'

const REFRESH_LABELS = { '': 'Off', auto: 'Auto' }

export function RefreshPicker({ tr }) {
  const label = REFRESH_LABELS[tr.refreshInterval] ?? tr.refreshInterval
  return (
    <ToolbarGroup>
      <Tooltip content="Refresh dashboard">
        <ToolbarButton icon="sync" aria-label="Refresh dashboard" onClick={tr.refresh} className="px-[9px]">
          <span className="sr-only">Refresh</span>
        </ToolbarButton>
      </Tooltip>
      <Dropdown
        align="right"
        panelClassName="w-[120px]"
        trigger={({ toggle, open }) => (
          <Tooltip content="Set auto refresh interval">
            <ToolbarButton aria-label={`Auto refresh: ${label}`} onClick={toggle} active={open} className="pr-[9px] pl-[10px]">
              {tr.refreshInterval ? <span>{label}</span> : null}
              <Icons.chevronDown size={14} className={cx('transition-transform', open && 'rotate-180')} />
            </ToolbarButton>
          </Tooltip>
        )}
      >
        {({ close }) =>
          REFRESH_INTERVALS.map((iv) => (
            <MenuItem
              key={iv || 'off'}
              checked={tr.refreshInterval === iv}
              onClick={() => {
                tr.setRefreshInterval(iv)
                close()
              }}
            >
              {REFRESH_LABELS[iv] ?? iv}
            </MenuItem>
          ))
        }
      </Dropdown>
    </ToolbarGroup>
  )
}

export function ShareButton({ dashboard, onOpenShare }) {
  const { notify } = useAppState()
  const copyLink = async () => {
    const ok = await copyText(window.location.href)
    notify(ok ? 'Your link has been copied to clipboard' : 'Unable to copy link', ok ? 'success' : 'error', ok ? dashboard.title : undefined)
  }
  return (
    <ToolbarGroup>
      <Tooltip content="Copy link">
        <ToolbarButton icon="share" aria-label="Share dashboard (copy link)" onClick={copyLink} className="px-[9px]">
          <span className="sr-only">Share</span>
        </ToolbarButton>
      </Tooltip>
      <Dropdown
        align="right"
        panelClassName="w-60"
        trigger={({ toggle, open }) => (
          <ToolbarButton aria-label="Share options" onClick={toggle} active={open} className="px-[9px]">
            <Icons.chevronDown size={14} className={cx('transition-transform', open && 'rotate-180')} />
          </ToolbarButton>
        )}
      >
        {({ close }) => (
          <>
            <MenuItem icon="link" onClick={() => (close(), copyLink())}>
              Copy link
            </MenuItem>
            <MenuItem icon="share" onClick={() => (close(), onOpenShare('link'))}>
              Share internally
            </MenuItem>
            <MenuItem icon="external" onClick={() => (close(), onOpenShare('external'))}>
              Share externally
            </MenuItem>
            <MenuItem icon="kiosk" onClick={() => (close(), onOpenShare('snapshot'))}>
              Share snapshot
            </MenuItem>
            <MenuDivider />
            <MenuItem icon="json" onClick={() => (close(), onOpenShare('export'))}>
              Export as JSON
            </MenuItem>
          </>
        )}
      </Dropdown>
    </ToolbarGroup>
  )
}

export function ViewingMenu({ dashboard }) {
  const { starred, toggleStar, notify } = useAppState()
  const [, setParams] = useSearchParams()
  const isStarred = starred.includes(dashboard.uid)
  const navigate = useNavigate()
  return (
    <Dropdown
      align="right"
      panelClassName="w-64"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className={cx('focus-ring flex h-8 items-center gap-2 rounded-md border border-medium bg-panel px-[10px] text-[14px] font-medium text-text transition-colors hover:bg-hover/70', open && 'bg-hover/70')}
        >
          <Icons.eye size={16} />
          Viewing
          <Icons.chevronDown size={14} className={cx('transition-transform', open && 'rotate-180')} />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <MenuGroupLabel>Mode</MenuGroupLabel>
          <MenuItem checked onClick={close} description="Read-only, anonymous access">
            Viewing
          </MenuItem>
          <MenuItem checked={false} onClick={() => (close(), notify('Sign in to edit dashboards', 'info', 'Editing is disabled for anonymous viewers.'))} description="Change panels and layout">
            Editing
          </MenuItem>
          <MenuDivider />
          <MenuItem
            icon={isStarred ? 'starFilled' : 'star'}
            onClick={() => {
              toggleStar(dashboard.uid)
              notify(isStarred ? 'Removed from starred' : 'Added to starred', 'success', dashboard.title)
              close()
            }}
          >
            {isStarred ? 'Unmark as favorite' : 'Mark as favorite'}
          </MenuItem>
          <MenuItem
            icon="kiosk"
            shortcut="d k"
            onClick={() => {
              close()
              setParams((p) => {
                const n = new URLSearchParams(p)
                n.set('kiosk', '')
                return n
              })
            }}
          >
            Kiosk mode
          </MenuItem>
          <MenuItem icon="dashboards" onClick={() => (close(), navigate('/dashboards'))}>
            Browse all dashboards
          </MenuItem>
        </>
      )}
    </Dropdown>
  )
}
