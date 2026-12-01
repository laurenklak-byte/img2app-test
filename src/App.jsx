import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import BrowseDashboards from './pages/BrowseDashboards.jsx'
import RecentlyDeleted from './pages/RecentlyDeleted.jsx'
import SectionPage from './pages/SectionPage.jsx'
import StarredPage from './pages/StarredPage.jsx'
import ExplorePage from './pages/ExplorePage.jsx'
import NotFound from './pages/NotFound.jsx'
import { HOME_UID } from './data/dashboards.js'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage uidOverride={HOME_UID} />} />
        <Route path="d/:uid/:slug?" element={<DashboardPage />} />
        <Route path="dashboards" element={<BrowseDashboards />} />
        <Route path="dashboards/f/:folderUid/:slug?" element={<BrowseDashboards />} />
        <Route path="dashboards/recently-deleted" element={<RecentlyDeleted />} />
        <Route path="starred" element={<StarredPage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="section/*" element={<SectionPage />} />
        <Route path="home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
