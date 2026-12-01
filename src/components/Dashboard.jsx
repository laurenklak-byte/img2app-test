import React, { useEffect, useMemo, useState } from 'react'
import TimePicker from './TimePicker.jsx'
import { ShareViewing, RightRail } from './Layout.jsx'
import { StatTile, ChartPanel, Panel } from './Charts.jsx'
import { buildBankingDashboard, buildGenericDashboard } from '../data.js'
import { parseTime, fmtAbs } from '../time.js'

const BANKING = 'banking-executive-overview'

export default function Dashboard({ slug, title }) {
  const [range, setRange] = useState({ from: 'now-6h', to: 'now' })
  const [refresh, setRefresh] = useState(30e3)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!refresh) return
    const id = setInterval(() => setNow(Date.now()), refresh)
    return () => clearInterval(id)
  }, [refresh])

  const from = parseTime(range.from, now) ?? now - 6 * 3600e3
  const to = parseTime(range.to, now, true) ?? now

  const shift = (dir) => {
    const d = (to - from) / 2
    setRange({ from: fmtAbs(from + dir * d), to: fmtAbs(to + dir * d) })
  }
  const zoomOut = () => {
    const d = to - from
    setRange({ from: fmtAbs(from - d / 2), to: fmtAbs(to + d / 2) })
  }

  const dash = useMemo(
    () => (slug === BANKING ? buildBankingDashboard(from, to) : buildGenericDashboard(slug, from, to)),
    [slug, from, to],
  )
  const statCols = dash.stats.length > 4 ? 'grid-cols-2 md:grid-cols-4 xl:grid-cols-8' : 'grid-cols-2 md:grid-cols-4'

  return (
    <div className="flex gap-2 px-4 pb-4 pt-2">
      <div className="flex-1 min-w-0">
        <div className="flex justify-end items-center gap-2 mb-2 flex-wrap">
          <TimePicker
            range={range}
            onApply={setRange}
            onShift={shift}
            onZoomOut={zoomOut}
            refresh={refresh}
            onRefreshChange={setRefresh}
            onRefreshNow={() => setNow(Date.now())}
          />
          <ShareViewing />
        </div>
        <Panel title="" className="mb-2 !pt-0">
          <div className="px-3 pb-4 pt-3">
            <h1 className="text-[24px] font-semibold text-white mb-3">{slug === BANKING ? '🏦 Grafana Bank — Executive Overview' : title}</h1>
            <p className="text-[14px]">
              {slug === BANKING
                ? 'The bank at a glance: money moved, growth, risk, and customer activity. All figures follow the dashboard time range.'
                : 'Sample dashboard with generated data. All figures follow the dashboard time range.'}
            </p>
          </div>
        </Panel>
        <div className={`grid gap-2 mb-2 ${statCols}`}>
          {dash.stats.map((s) => <StatTile key={s.title} stat={s} />)}
        </div>
        <div className="grid gap-2 grid-cols-1 lg:grid-cols-3">
          {dash.charts.map((c) => <ChartPanel key={c.title} chart={c} from={from} to={to} />)}
        </div>
      </div>
      <RightRail />
    </div>
  )
}
