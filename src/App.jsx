import React, { useEffect, useState } from 'react'
import { Header, Sidebar } from './components/Layout.jsx'
import Home from './components/Home.jsx'
import Dashboards, { FOLDERS } from './components/Dashboards.jsx'
import Dashboard from './components/Dashboard.jsx'

const useHash = () => {
  const [h, setH] = useState(() => location.hash.slice(1) || '/')
  useEffect(() => {
    const f = () => { setH(location.hash.slice(1) || '/'); document.getElementById('main')?.scrollTo(0, 0) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return h
}

const find = (slug) => {
  for (const f of FOLDERS) { const i = f.items.find((x) => x.slug === slug); if (i) return { ...i, folder: f.name } }
  return null
}

export default function App() {
  const route = useHash()
  const [docked, setDocked] = useState(true)
  const [openIds, setOpenIds] = useState([])
  const [recent, setRecent] = useState([{ slug: 'grafana-play-home', title: 'Grafana Play Home', folder: 'Examples' }])
  const [stars, setStars] = useState([])

  const slug = route.startsWith('/d/') ? route.slice(3) : null
  const dash = slug && (find(slug) || { slug, title: slug.replace(/-/g, ' '), folder: 'General', tags: [] })

  useEffect(() => {
    const entry = route === '/' ? find('grafana-play-home') : dash
    if (entry) setRecent((r) => [{ slug: entry.slug, title: entry.title, folder: entry.folder }, ...r.filter((x) => x.slug !== entry.slug)].slice(0, 5))
  }, [route])

  let crumbs, page
  if (route.startsWith('/dashboards')) {
    crumbs = [{ label: 'Dashboards' }]
    page = <Dashboards recent={recent} clearRecent={() => setRecent([])} stars={stars} toggleStar={(s) => setStars((x) => (x.includes(s) ? x.filter((y) => y !== s) : [...x, s]))} />
  } else if (dash) {
    crumbs = [{ label: 'Dashboards', href: '#/dashboards' }, { label: dash.folder, href: '#/dashboards' }, { label: dash.title }]
    page = <Dashboard key={dash.slug} slug={dash.slug} title={dash.title} />
  } else {
    crumbs = [{ label: 'Dashboards', href: '#/dashboards' }, { label: 'Examples', href: '#/dashboards' }, { label: 'Grafana Play Home' }]
    page = <Home />
  }

  return (
    <div className="h-full flex flex-col bg-canvas">
      <Header crumbs={crumbs} menuOpen={docked} onMenu={() => setDocked((d) => !d)} />
      <div className="flex-1 min-h-0 flex">
        {docked && <Sidebar route={route} docked={docked} onToggle={() => setDocked(false)} openIds={openIds} setOpenIds={setOpenIds} />}
        <main id="main" className="flex-1 min-w-0 overflow-y-auto bg-page border-l border-t border-line rounded-tl-lg">{page}</main>
      </div>
    </div>
  )
}
