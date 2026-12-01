import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageSurface } from '../components/layout/AppLayout.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import { Icons } from '../components/icons.jsx'
import { Button } from '../components/ui.jsx'
import { findNode } from '../data/nav.js'
import { DASHBOARDS, dashboardUrl, getFolder } from '../data/dashboards.js'
import { useAppState } from '../state/AppState.jsx'
import NotFound from './NotFound.jsx'

// Sections that have related example dashboards in this sandbox.
const RELATED = {
  testing: ['k6', 'synthetics'],
  'testing/performance': ['k6'],
  'testing/synthetics': ['synthetics'],
  observability: ['kubernetes', 'banking-fe-alerts', 'databases'],
  'observability/frontend': ['banking-fe-alerts'],
  'observability/kubernetes': ['kubernetes'],
  'observability/databases': ['databases'],
  'observability/application': ['logs-traces', 'banking'],
  'drilldown/logs': ['logs-traces'],
  'drilldown/traces': ['logs-traces'],
  ai: ['assistant'],
  'ai/assistant': ['assistant'],
  'observability/cloud': ['cloud-cost'],
}

function rootIcon(id) {
  const r = findNode(id.split('/')[0])
  return r?.node.icon || 'apps'
}

export default function SectionPage() {
  const id = useParams()['*']?.replace(/\/$/, '') || ''
  const found = findNode(id)
  const { notify, setChatOpen } = useAppState()
  useEffect(() => {
    if (found) document.title = `${found.node.text} - Grafana`
  }, [found])
  if (!found) return <NotFound />
  const { node, parent } = found
  const folders = RELATED[node.id] || []
  const related = DASHBOARDS.filter((d) => folders.includes(d.folderUid))

  return (
    <PageSurface>
      <div className="px-[32px] pt-[32px] pb-[24px]">
        <PageHeader icon={node.icon || rootIcon(node.id)} title={node.text} subTitle={node.subTitle} />

        {node.children?.length > 0 && (
          <div className="mt-[28px] grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-[16px]">
            {node.children.map((c) => (
              <Link key={c.id} to={c.url} className="group flex flex-col rounded-[8px] border border-weak bg-panel p-[16px] transition-colors hover:border-medium hover:bg-[#16181d]">
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-medium text-text">{c.text}</span>
                  <Icons.chevronRight size={16} className="text-muted transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-[8px] text-[14px] text-muted">{c.subTitle}</p>
              </Link>
            ))}
          </div>
        )}

        {!node.children?.length && (
          <div className="mt-[28px] rounded-[8px] border border-weak bg-panel p-[24px]">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-badge-blue-bg text-badge-blue">
                <Icons.info size={20} />
              </div>
              <div className="min-w-0">
                <h2 className="text-[16px] font-medium text-strong-text">{node.text} isn't configured in this sandbox</h2>
                <p className="mt-2 max-w-2xl text-[14px] text-muted">
                  Grafana Play is a read-only demo instance. {parent ? `${parent.text} → ${node.text}` : node.text} is available in your own Grafana Cloud stack, where you can connect data sources and save your work.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="primary" iconRight="external" onClick={() => window.open('https://grafana.com/auth/sign-up/create-user', '_blank', 'noopener')}>
                    Create free account
                  </Button>
                  <Button icon="chatSparkle" onClick={() => setChatOpen(true)}>
                    Ask the assistant
                  </Button>
                  <Button variant="ghost" icon="book" onClick={() => notify('Documentation opens in a new tab on grafana.com', 'info')}>
                    Learn more
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {related.length > 0 && (
          <section className="mt-[32px]">
            <h2 className="text-[18px] font-medium text-text">Related example dashboards</h2>
            <div className="mt-[12px] grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-[12px]">
              {related.map((d) => (
                <Link key={d.uid} to={dashboardUrl(d)} className="flex items-center gap-3 rounded-[6px] border border-weak bg-panel px-[14px] py-[12px] hover:border-medium hover:bg-[#16181d]">
                  <Icons.dashboard size={18} className="shrink-0 text-accent" />
                  <div className="min-w-0">
                    <div className="truncate text-[14px] text-text">{d.title}</div>
                    <div className="truncate text-[13px] text-muted">{getFolder(d.folderUid)?.title}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </PageSurface>
  )
}
