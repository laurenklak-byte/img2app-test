import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageSurface } from '../components/layout/AppLayout.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import { Button, EmptyState, Input } from '../components/ui.jsx'

export default function RecentlyDeleted() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  useEffect(() => {
    document.title = 'Recently deleted - Dashboards - Grafana'
  }, [])
  return (
    <PageSurface>
      <div className="px-[32px] pt-[32px] pb-[16px]">
        <PageHeader
          icon="trash"
          title="Recently deleted"
          subTitle="Any items listed here for more than 30 days will be automatically deleted."
          actions={
            <Button icon="arrowLeft" onClick={() => navigate('/dashboards')}>
              Back to dashboards
            </Button>
          }
        />
        <Input icon="search" className="mt-[28px] h-[30px]" placeholder="Search for dashboards" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search deleted dashboards" />
        <div className="mt-[12px] flex h-[32px] items-center border-b border-weak text-[14px] font-medium text-text">
          <div className="w-[50%] pl-[32px]">Name</div>
          <div className="w-[25%]">Location</div>
          <div className="flex-1">Deleted</div>
        </div>
        <EmptyState icon="trash" title={q ? `No deleted dashboards match "${q}"` : "You haven't deleted any dashboards recently."}>
          Grafana Play is read-only, so nothing has been deleted here. Dashboards you delete in your own Grafana stay restorable for 30 days.
        </EmptyState>
      </div>
    </PageSurface>
  )
}
