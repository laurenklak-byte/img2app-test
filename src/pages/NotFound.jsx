import { Link } from 'react-router-dom'
import { PageSurface } from '../components/layout/AppLayout.jsx'
import { Mascot } from '../components/Brand.jsx'

export default function NotFound({ title = 'Page not found', message = "We could not find the page you're looking for. It may have been moved or deleted." }) {
  return (
    <PageSurface>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <Mascot width={120} />
        <h1 className="text-[24px] font-semibold text-text">{title}</h1>
        <p className="max-w-md text-[14px] text-muted">{message}</p>
        <div className="flex gap-3">
          <Link to="/" className="inline-flex h-8 items-center rounded-md bg-[#ccd1d8] px-3 text-[14px] font-medium text-[#0b0c0e] hover:bg-white">
            Go to home
          </Link>
          <Link to="/dashboards" className="inline-flex h-8 items-center rounded-md border border-medium bg-secondary px-3 text-[14px] font-medium text-text hover:bg-secondary-hover">
            Browse dashboards
          </Link>
        </div>
      </div>
    </PageSurface>
  )
}
