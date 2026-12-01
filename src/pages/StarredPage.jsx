import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PageSurface } from '../components/layout/AppLayout.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import { EmptyState, IconButton, TagChip } from '../components/ui.jsx'
import { Icons } from '../components/icons.jsx'
import { useAppState } from '../state/AppState.jsx'
import { getDashboard, getFolder, dashboardUrl } from '../data/dashboards.js'
import { tagColor } from '../lib/color.js'

export default function StarredPage() {
  const { starred, toggleStar } = useAppState()
  const items = starred.map(getDashboard).filter(Boolean)
  useEffect(() => {
    document.title = 'Starred - Grafana'
  }, [])
  return (
    <PageSurface>
      <div className="px-[32px] pt-[32px] pb-[16px]">
        <PageHeader icon="star" title="Starred" subTitle="Dashboards you have marked as favorites. They also appear under Starred in the menu." />
        <div className="mt-[28px]">
          {items.length === 0 ? (
            <EmptyState icon="star" title="No starred dashboards yet">
              Open any dashboard and select the star icon next to its title, or use the star toggles in a dashboard list.
            </EmptyState>
          ) : (
            <ul className="border-t border-weak">
              {items.map((d) => (
                <li key={d.uid} className="flex h-[44px] items-center gap-3 border-b border-weak px-2 hover:bg-hover/30">
                  <Icons.dashboard size={16} className="shrink-0 text-text" />
                  <Link to={dashboardUrl(d)} className="min-w-0 truncate text-[14px] text-text hover:underline">
                    {d.title}
                  </Link>
                  <span className="flex shrink-0 items-center gap-1.5 text-[13px] text-muted">
                    <Icons.folder size={13} />
                    {getFolder(d.folderUid)?.title ?? 'Dashboards'}
                  </span>
                  <div className="ml-auto flex shrink-0 gap-1">
                    {d.tags.map((t) => (
                      <TagChip key={t} name={t} color={tagColor(t)} />
                    ))}
                  </div>
                  <IconButton icon="starFilled" label="Unmark as favorite" onClick={() => toggleStar(d.uid)} className="h-7 w-7 text-[#f5b73d]" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageSurface>
  )
}
