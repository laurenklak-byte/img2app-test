import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { PageSurface } from '../components/layout/AppLayout.jsx'
import PanelChrome from '../components/dashboard/PanelChrome.jsx'
import TimeRangePicker from '../components/dashboard/TimeRangePicker.jsx'
import { RefreshPicker, ShareButton, ViewingMenu } from '../components/dashboard/DashboardControls.jsx'
import { ShareDrawer, InspectDrawer } from '../components/dashboard/Drawers.jsx'
import StatPanel from '../components/panels/StatPanel.jsx'
import TimeSeriesPanel from '../components/panels/TimeSeriesPanel.jsx'
import { TextPanel, GaugePanel, BarGaugePanel, TablePanel, DashListPanel } from '../components/panels/OtherPanels.jsx'
import { WelcomePanel, LinkTabsPanel, FeaturedContributorPanel, VizOfMonthPanel, ContributorsPanel } from '../components/panels/HomePanels.jsx'
import { Icons } from '../components/icons.jsx'
import { Tooltip, Button, EmptyState, cx } from '../components/ui.jsx'
import { getDashboard } from '../data/dashboards.js'
import { useAppState } from '../state/AppState.jsx'
import { useTimeRange } from '../state/useTimeRange.js'
import { computePanelData, panelRange } from '../lib/panelData.js'
import { shiftRange, zoomOutRange } from '../lib/time.js'
import { copyText } from '../lib/storage.js'

const ROW_H = 30
const GAP = 8

function timeOverrideLabel(panel) {
  if (!panel.timeFrom) return null
  const m = String(panel.timeFrom).match(/^(\d+)([mhd])$/)
  if (!m) return null
  const n = parseInt(m[1], 10)
  const unit = { m: 'minute', h: 'hour', d: 'day' }[m[2]]
  return `Last ${n} ${unit}${n === 1 ? '' : 's'}`
}

function PanelBody({ panel, size, data, range, tz, onZoom }) {
  switch (panel.type) {
    case 'stat':
      return <StatPanel panel={panel} width={size.width} height={size.height} data={data} range={range} />
    case 'timeseries':
      return <TimeSeriesPanel panel={panel} width={size.width} height={size.height} data={data} range={range} tz={tz} onZoom={onZoom} />
    case 'text':
      return <TextPanel panel={panel} />
    case 'gauge':
      return <GaugePanel panel={panel} width={size.width} height={size.height} data={data} />
    case 'bargauge':
      return <BarGaugePanel panel={panel} width={size.width} height={size.height} data={data} />
    case 'table':
      return <TablePanel panel={panel} data={data} />
    case 'dashlist':
      return <DashListPanel panel={panel} />
    case 'welcome':
      return <WelcomePanel width={size.width} />
    case 'linktabs':
      return <LinkTabsPanel />
    case 'featured':
      return <FeaturedContributorPanel />
    case 'vizmonth':
      return <VizOfMonthPanel width={size.width} />
    case 'contributors':
      return <ContributorsPanel width={size.width} />
    default:
      return <div className="p-3 text-muted">Unknown panel type: {panel.type}</div>
  }
}

/** Runs the panel queries against the dashboard (or overridden) time range. */
function DataPanel({ panel, tr, tz, ctx }) {
  const range = useMemo(() => panelRange(panel, tr.range, tr.now), [panel, tr.range, tr.now])
  return (
    <PanelChrome
      panel={panel}
      loading={tr.loading && panel.targets?.length > 0}
      timeOverrideLabel={timeOverrideLabel(panel)}
      isViewing={ctx.viewPanelId === panel.id}
      highlighted={ctx.highlightId === panel.id}
      onView={() => ctx.toggleView(panel.id)}
      onInspect={(tab) => ctx.openInspect(panel, range, tab)}
      onExplore={() => ctx.explore(panel)}
      onShare={() => ctx.sharePanel(panel)}
      onHover={ctx.setHovered}
    >
      {(size) => <MeasuredPanel panel={panel} size={size} range={range} tz={tz} onZoom={ctx.zoomTo} />}
    </PanelChrome>
  )
}

function MeasuredPanel({ panel, size, range, tz, onZoom }) {
  const bucket = Math.max(20, Math.round(size.width / 20) * 20)
  const data = useMemo(() => (panel.targets?.length ? computePanelData(panel, range, bucket) : {}), [panel, range, bucket])
  return <PanelBody panel={panel} size={size} data={data} range={range} tz={tz} onZoom={onZoom} />
}

function useIsNarrow() {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 769)
  useEffect(() => {
    const h = () => setNarrow(window.innerWidth < 769)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return narrow
}

function DashboardGrid({ dashboard, tr, tz, ctx }) {
  const narrow = useIsNarrow()
  if (narrow) {
    return (
      <div className="flex flex-col gap-[8px]">
        {dashboard.panels.map((p) => (
          <div key={p.id} style={{ height: Math.max(p.type === 'stat' ? 150 : 240, p.gridPos.h * (ROW_H + GAP) - GAP) }}>
            <DataPanel panel={p} tr={tr} tz={tz} ctx={ctx} />
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))', gridAutoRows: `${ROW_H}px`, gap: GAP }}>
      {dashboard.panels.map((p) => (
        <div
          key={p.id}
          className="min-w-0"
          style={{ gridColumn: `${p.gridPos.x + 1} / span ${p.gridPos.w}`, gridRow: `${p.gridPos.y + 1} / span ${p.gridPos.h}` }}
        >
          <DataPanel panel={p} tr={tr} tz={tz} ctx={ctx} />
        </div>
      ))}
    </div>
  )
}

function OutlinePane({ dashboard, onSelect, onClose }) {
  return (
    <div className="flex h-full w-[260px] flex-col">
      <div className="flex h-[44px] shrink-0 items-center justify-between border-b border-weak pr-2 pl-3">
        <span className="text-[14px] font-medium text-strong-text">Outline</span>
        <button type="button" aria-label="Close outline" onClick={onClose} className="rounded p-1 text-muted hover:bg-hover hover:text-text">
          <Icons.times size={16} />
        </button>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-2">
        <div className="mb-1 flex items-center gap-2 px-2 py-1 text-[13px] font-medium text-text">
          <Icons.dashboard size={14} className="text-muted" />
          <span className="truncate">{dashboard.title}</span>
        </div>
        <ul className="ml-[13px] border-l border-weak pl-2">
          {dashboard.panels.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onSelect(p.id)} className="flex w-full items-center gap-2 rounded px-2 py-[6px] text-left text-[13px] text-muted hover:bg-hover hover:text-text">
                <Icons.chevronRight size={12} className="shrink-0" />
                <span className="truncate">{p.title || (p.type === 'text' ? 'Text' : p.type)}</span>
                <span className="ml-auto shrink-0 text-[11px] text-disabled">{p.type}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function DashboardPage({ uidOverride }) {
  const params = useParams()
  const uid = uidOverride || params.uid
  const dashboard = getDashboard(uid)
  if (!dashboard) {
    return (
      <PageSurface>
        <EmptyState title="Dashboard not found" icon="dashboard">
          The dashboard you are looking for does not exist or was deleted.
        </EmptyState>
      </PageSurface>
    )
  }
  return <DashboardView key={dashboard.uid} dashboard={dashboard} />
}

function DashboardView({ dashboard }) {
  const { addRecent, timeZone, toggleStar, starred, notify } = useAppState()
  const tr = useTimeRange(dashboard)
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const kiosk = searchParams.has('kiosk')
  const viewPanelId = searchParams.get('viewPanel') ? parseInt(searchParams.get('viewPanel'), 10) : null
  const [share, setShare] = useState(null)
  const [inspect, setInspect] = useState(null)
  const [pane, setPane] = useState(null) // 'outline' | null
  const [paneCollapsed, setPaneCollapsed] = useState(false)
  const [highlightId, setHighlightId] = useState(null)
  const hoveredRef = useRef(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    addRecent(dashboard.uid)
    document.title = `${dashboard.title} - Dashboards - Grafana`
  }, [dashboard, addRecent])

  const setParam = useCallback(
    (key, value) =>
      setSearchParams((prev) => {
        const p = new URLSearchParams(prev)
        if (value == null) p.delete(key)
        else p.set(key, value)
        return p
      }),
    [setSearchParams],
  )

  const ctx = useMemo(
    () => ({
      viewPanelId,
      highlightId,
      toggleView: (id) => setParam('viewPanel', viewPanelId === id ? null : String(id)),
      openInspect: (panel, range, tab) => setInspect({ panel, range, tab }),
      explore: (panel) => {
        const t = panel.targets[0]
        navigate(`/explore?metric=${encodeURIComponent(t.metric)}&from=${encodeURIComponent(tr.raw.from)}&to=${encodeURIComponent(tr.raw.to)}`)
      },
      sharePanel: async (panel) => {
        const u = new URL(window.location.href)
        u.searchParams.set('viewPanel', String(panel.id))
        const ok = await copyText(u.toString())
        notify(ok ? 'Panel link copied to clipboard' : 'Unable to copy link', ok ? 'success' : 'error', panel.title)
      },
      setHovered: (id) => (hoveredRef.current = id),
      zoomTo: (from, to) => tr.setRaw({ from: String(from), to: String(to) }),
    }),
    [viewPanelId, highlightId, setParam, navigate, tr, notify],
  )

  // keyboard shortcuts: Esc, v, i, and two-key sequences (t←, t→, tz, dr, dk, ds)
  useEffect(() => {
    let prefix = null
    let timer = null
    const h = (e) => {
      if (/input|textarea|select/i.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return
      if (document.querySelector('[role="dialog"]')) return
      if (e.key === 'Escape') {
        if (viewPanelId != null) setParam('viewPanel', null)
        else if (kiosk) setParam('kiosk', null)
        return
      }
      if (prefix) {
        const combo = prefix + e.key
        prefix = null
        clearTimeout(timer)
        if (combo === 'tArrowLeft') tr.setRaw(shiftRange(tr.range, -1))
        else if (combo === 'tArrowRight') tr.setRaw(shiftRange(tr.range, 1))
        else if (combo === 'tz') tr.setRaw(zoomOutRange(tr.range))
        else if (combo === 'dr') tr.refresh()
        else if (combo === 'dk') setParam('kiosk', kiosk ? null : '')
        else if (combo === 'ds') toggleStar(dashboard.uid)
        return
      }
      if (e.key === 't' || e.key === 'd') {
        prefix = e.key
        timer = setTimeout(() => (prefix = null), 1200)
        return
      }
      const hovered = dashboard.panels.find((p) => p.id === hoveredRef.current)
      if (e.key === 'v' && hovered) ctx.toggleView(hovered.id)
      if (e.key === 'i' && hovered && hovered.targets?.length) setInspect({ panel: hovered, range: panelRange(hovered, tr.range, tr.now), tab: 'data' })
    }
    document.addEventListener('keydown', h)
    return () => {
      document.removeEventListener('keydown', h)
      clearTimeout(timer)
    }
  }, [viewPanelId, kiosk, setParam, tr, toggleStar, dashboard, ctx])

  const selectFromOutline = (id) => {
    setParam('viewPanel', null)
    requestAnimationFrame(() => {
      document.getElementById(`panel-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setHighlightId(id)
      setTimeout(() => setHighlightId(null), 1400)
    })
  }

  const viewPanel = viewPanelId != null ? dashboard.panels.find((p) => p.id === viewPanelId) : null
  const isStarred = starred.includes(dashboard.uid)

  const inspectData = useMemo(() => (inspect ? computePanelData(inspect.panel, inspect.range, 600) : null), [inspect])

  return (
    <PageSurface scroll={false} className={cx(kiosk && 'rounded-none border-0')}>
      {!kiosk && (
        <div className="flex h-[62px] shrink-0 items-start gap-[8px] pt-[15px] pr-[15px] pl-[17px]">
          {viewPanel && (
            <Button icon="arrowLeft" onClick={() => setParam('viewPanel', null)} className="mr-auto">
              Back to dashboard
            </Button>
          )}
          <div className="ml-auto flex flex-wrap items-center justify-end gap-[8px]">
            {isStarred && (
              <Tooltip content="Unmark as favorite">
                <button type="button" aria-label="Unmark as favorite" onClick={() => toggleStar(dashboard.uid)} className="flex h-8 w-8 items-center justify-center rounded-md text-[#f5b73d] hover:bg-hover">
                  <Icons.starFilled size={16} />
                </button>
              </Tooltip>
            )}
            {!dashboard.hideTimePicker && (
              <>
                <TimeRangePicker tr={tr} />
                <RefreshPicker tr={tr} />
              </>
            )}
            <ShareButton dashboard={dashboard} onOpenShare={(t) => setShare(t)} />
            <ViewingMenu dashboard={dashboard} />
          </div>
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        <div ref={scrollRef} className={cx('scrollbar-thin min-w-0 flex-1 overflow-y-auto pb-[16px]', kiosk ? 'px-[16px] pt-[16px]' : 'pr-[8px] pl-[17px]')}>
          {viewPanel ? (
            <div className="h-full min-h-[300px] pb-1">
              <DataPanel panel={viewPanel} tr={tr} tz={timeZone} ctx={ctx} />
            </div>
          ) : (
            <DashboardGrid dashboard={dashboard} tr={tr} tz={timeZone} ctx={ctx} />
          )}
        </div>
        {!kiosk && (
          <aside className={cx('mb-[2px] ml-[17px] shrink-0 rounded-[6px] border border-weak bg-panel transition-[width]', paneCollapsed ? 'mr-[8px] w-[34px]' : 'mr-[17px]', 'hidden md:flex')}>
            {pane === 'outline' && !paneCollapsed ? (
              <div className="flex">
                <OutlinePane dashboard={dashboard} onSelect={selectFromOutline} onClose={() => setPane(null)} />
                <div className="w-px bg-weak" />
              </div>
            ) : null}
            <div className={cx('flex flex-col items-center pt-[8px]', paneCollapsed ? 'w-[32px]' : 'w-[40px]')}>
              {!paneCollapsed && (
                <>
                  <Tooltip content="Export" placement="left">
                    <button type="button" aria-label="Export dashboard" onClick={() => setShare('export')} className="flex h-[34px] w-[30px] items-center justify-center rounded text-muted hover:bg-hover hover:text-text">
                      <Icons.export size={17} />
                    </button>
                  </Tooltip>
                  <Tooltip content="Outline" placement="left">
                    <button
                      type="button"
                      aria-label="Dashboard outline"
                      aria-pressed={pane === 'outline'}
                      onClick={() => setPane((p) => (p === 'outline' ? null : 'outline'))}
                      className={cx('mt-[4px] flex h-[34px] w-[30px] items-center justify-center rounded hover:bg-hover hover:text-text', pane === 'outline' ? 'bg-hover text-text' : 'text-muted')}
                    >
                      <Icons.outline size={17} />
                    </button>
                  </Tooltip>
                  <div className="my-[12px] h-px w-[26px] bg-weak" />
                </>
              )}
              <Tooltip content={paneCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} placement="left">
                <button
                  type="button"
                  aria-label={paneCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  onClick={() => setPaneCollapsed((c) => !c)}
                  className="flex h-[30px] w-[30px] items-center justify-center rounded text-muted hover:bg-hover hover:text-text"
                >
                  {paneCollapsed ? <Icons.expandLeft size={17} /> : <Icons.collapseRight size={17} />}
                </button>
              </Tooltip>
            </div>
          </aside>
        )}
      </div>
      {kiosk && (
        <button
          type="button"
          onClick={() => setParam('kiosk', null)}
          className="fixed top-3 right-3 z-50 flex items-center gap-2 rounded-md border border-weak bg-elevated/90 px-3 py-1.5 text-[13px] text-text opacity-30 transition-opacity hover:opacity-100"
        >
          <Icons.times size={14} /> Exit kiosk mode (Esc)
        </button>
      )}
      {share && <ShareDrawer dashboard={dashboard} range={tr.range} initialTab={share} onClose={() => setShare(null)} />}
      {inspect && inspectData && <InspectDrawer panel={inspect.panel} data={inspectData} tab={inspect.tab} onClose={() => setInspect(null)} />}
    </PageSurface>
  )
}
