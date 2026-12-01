import { useMemo, useState } from 'react'
import { Drawer, Button, Checkbox, cx } from '../ui.jsx'
import { Icons } from '../icons.jsx'
import { copyText, downloadFile } from '../../lib/storage.js'
import { useAppState } from '../../state/AppState.jsx'
import { formatTime } from '../../lib/time.js'
import { formatValue } from '../../lib/format.js'
import { panelDataTable } from '../../lib/panelData.js'
import { slugify } from '../../data/dashboards.js'
import { rand3, hashString } from '../../lib/random.js'

function CodeBlock({ text }) {
  return (
    <pre className="scrollbar-thin max-h-[56vh] overflow-auto rounded-md border border-weak bg-[#0d0e11] p-3 font-mono text-[12px] leading-[18px] text-[#b4bcc8]">
      {text}
    </pre>
  )
}

export function ShareDrawer({ dashboard, range, initialTab = 'link', onClose }) {
  const { notify, timeZone } = useAppState()
  const [tab, setTab] = useState(initialTab === 'export' ? 'export' : initialTab === 'link' ? 'link' : 'external')
  const [lockTime, setLockTime] = useState(true)
  const [shorten, setShorten] = useState(false)
  const [externally, setExternally] = useState(false)

  const url = useMemo(() => {
    const u = new URL(window.location.href)
    u.searchParams.delete('kiosk')
    if (lockTime) {
      u.searchParams.set('from', String(range.from))
      u.searchParams.set('to', String(range.to))
    }
    if (shorten) {
      const code = Math.floor(rand3(hashString(u.toString()), 1, 2) * 1e9).toString(36)
      return `${u.origin}/goto/${code}?orgId=1`
    }
    return u.toString()
  }, [lockTime, shorten, range.from, range.to])

  const json = useMemo(() => {
    const model = {
      uid: externally ? undefined : dashboard.uid,
      title: dashboard.title,
      tags: dashboard.tags,
      timezone: timeZone,
      schemaVersion: 41,
      time: dashboard.time,
      refresh: dashboard.refresh,
      panels: dashboard.panels.map((p) => ({ id: p.id, type: p.type, title: p.title, gridPos: p.gridPos, targets: p.targets, options: p.options, fieldConfig: p.fieldConfig ? { defaults: p.fieldConfig } : undefined })),
    }
    if (externally) model.__inputs = [{ name: 'DS_PROMETHEUS', label: 'Prometheus', type: 'datasource', pluginId: 'prometheus' }]
    return JSON.stringify(model, null, 2)
  }, [dashboard, externally, timeZone])

  return (
    <Drawer
      title={`Share ${dashboard.title}`}
      onClose={onClose}
      width={620}
      tabs={[
        { id: 'link', label: 'Link' },
        { id: 'external', label: 'Share externally' },
        { id: 'export', label: 'Export' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'link' && (
        <div className="space-y-4">
          <p className="text-[14px] text-text">Create and copy a link to this dashboard. Anyone with access to Grafana Play can open it.</p>
          <div className="space-y-2">
            <Checkbox checked={lockTime} onChange={setLockTime} label="Lock time range" />
            <div className="pl-6 text-[12px] text-muted">
              {lockTime ? `${formatTime(range.from, timeZone)} to ${formatTime(range.to, timeZone)}` : 'The link keeps the relative time range'}
            </div>
            <Checkbox checked={shorten} onChange={setShorten} label="Shorten link" />
          </div>
          <div className="flex gap-2">
            <input readOnly value={url} className="h-8 min-w-0 flex-1 rounded-md border border-medium bg-panel px-2 font-mono text-[12px] text-text outline-none" onFocus={(e) => e.target.select()} aria-label="Dashboard link" />
            <Button
              variant="primary"
              icon="copy"
              onClick={async () => {
                const ok = await copyText(url)
                notify(ok ? 'Your link has been copied to clipboard' : 'Unable to copy link', ok ? 'success' : 'error')
              }}
            >
              Copy link
            </Button>
          </div>
        </div>
      )}
      {tab === 'external' && (
        <div className="space-y-4 text-[14px] text-text">
          <div className="flex gap-3 rounded-md border border-[#3d71d9]/40 bg-[#14213d] p-3">
            <Icons.info size={18} className="mt-0.5 shrink-0 text-[#8ab8ff]" />
            <div>
              <div className="font-medium text-strong-text">Externally shared dashboards need an account</div>
              <div className="mt-1 text-[13px]">Grafana Play is a read-only sandbox. Create a free Grafana Cloud account to share dashboards publicly or with specific people by email.</div>
            </div>
          </div>
          <Button variant="secondary" iconRight="external" onClick={() => window.open('https://grafana.com/auth/sign-up/create-user', '_blank', 'noopener')}>
            Create free account
          </Button>
        </div>
      )}
      {tab === 'export' && (
        <div className="space-y-3">
          <p className="text-[14px] text-text">Export this dashboard as JSON to import it in another Grafana instance.</p>
          <Checkbox checked={externally} onChange={setExternally} label="Export the dashboard to use in another instance" />
          <CodeBlock text={json} />
          <div className="flex gap-2">
            <Button variant="primary" icon="download" onClick={() => downloadFile(`${slugify(dashboard.title)}-${Date.now()}.json`, json)}>
              Download file
            </Button>
            <Button
              icon="copy"
              onClick={async () => {
                const ok = await copyText(json)
                notify(ok ? 'Dashboard JSON copied to clipboard' : 'Unable to copy', ok ? 'success' : 'error')
              }}
            >
              Copy to clipboard
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  )
}

export function InspectDrawer({ panel, data, tab: initialTab = 'data', onClose }) {
  const { timeZone, notify } = useAppState()
  const [tab, setTab] = useState(initialTab)
  const [formatted, setFormatted] = useState(true)
  const table = useMemo(() => panelDataTable(panel, data), [panel, data])
  const unit = data.unit
  const fmt = (v, ci) => {
    if (table.timeCol === ci) return formatted ? formatTime(v, timeZone) : String(v)
    if (typeof v === 'number') return formatted ? formatValue(v, unit, panel.fieldConfig?.decimals ?? 2) : String(+v.toFixed(6))
    return v == null ? '' : String(v)
  }
  const csv = () => {
    const lines = [table.header.join(',')]
    for (const r of table.rows) lines.push(r.map((v, ci) => (table.timeCol === ci ? new Date(v).toISOString() : v ?? '')).join(','))
    downloadFile(`${slugify(panel.title || 'panel')}-data-${Date.now()}.csv`, lines.join('\n'), 'text/csv')
  }
  const json = JSON.stringify({ id: panel.id, type: panel.type, title: panel.title, gridPos: panel.gridPos, targets: panel.targets, options: panel.options, fieldConfig: panel.fieldConfig }, null, 2)
  return (
    <Drawer
      title={`Inspect: ${panel.title || panel.type}`}
      subtitle={`${table.rows.length} rows`}
      onClose={onClose}
      width={680}
      tabs={[
        { id: 'data', label: 'Data' },
        { id: 'json', label: 'JSON' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'data' ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Checkbox checked={formatted} onChange={setFormatted} label="Formatted data" />
            <Button variant="primary" icon="download" onClick={csv} size="sm">
              Download CSV
            </Button>
          </div>
          {table.summary != null && (
            <div className="text-[13px] text-muted">
              Reduced value: <span className="font-medium text-strong-text">{formatValue(table.summary, unit, panel.fieldConfig?.decimals)}</span>
            </div>
          )}
          <div className="scrollbar-thin max-h-[62vh] overflow-auto rounded-md border border-weak">
            <table className="w-full text-[13px]">
              <thead className="sticky top-0 bg-[#202226]">
                <tr>
                  {table.header.map((h) => (
                    <th key={h} className="border-b border-weak px-3 py-2 text-left font-medium whitespace-nowrap text-strong-text">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.slice(-500).map((r, i) => (
                  <tr key={i} className={cx('border-b border-weak', i % 2 && 'bg-white/[0.015]')}>
                    {r.map((v, ci) => (
                      <td key={ci} className="px-3 py-1.5 whitespace-nowrap text-text tabular-nums">
                        {fmt(v, ci)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <CodeBlock text={json} />
          <Button
            icon="copy"
            onClick={async () => {
              const ok = await copyText(json)
              notify(ok ? 'Panel JSON copied to clipboard' : 'Unable to copy', ok ? 'success' : 'error')
            }}
          >
            Copy to clipboard
          </Button>
        </div>
      )}
    </Drawer>
  )
}
