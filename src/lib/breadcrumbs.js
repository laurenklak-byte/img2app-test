import { getDashboard, getFolder, folderUrl, dashboardUrl, HOME_UID } from '../data/dashboards.js'
import { findNode } from '../data/nav.js'

/** Breadcrumb trail for a pathname: [{ text, url }] */
export function breadcrumbsFor(pathname) {
  const dash = (uid) => {
    const d = getDashboard(uid)
    if (!d) return [{ text: 'Dashboards', url: '/dashboards' }, { text: 'Not found' }]
    const f = getFolder(d.folderUid)
    const out = [{ text: 'Dashboards', url: '/dashboards' }]
    if (f) out.push({ text: f.title, url: folderUrl(f) })
    out.push({ text: d.title, url: dashboardUrl(d) })
    return out
  }
  if (pathname === '/') return dash(HOME_UID)
  let m = pathname.match(/^\/d\/([^/]+)/)
  if (m) return dash(m[1])
  m = pathname.match(/^\/dashboards\/f\/([^/]+)/)
  if (m) {
    const f = getFolder(m[1])
    return [{ text: 'Dashboards', url: '/dashboards' }, { text: f ? f.title : 'Folder', url: pathname }]
  }
  if (pathname.startsWith('/dashboards/recently-deleted')) return [{ text: 'Dashboards', url: '/dashboards' }, { text: 'Recently deleted', url: pathname }]
  if (pathname.startsWith('/dashboards')) return [{ text: 'Dashboards', url: '/dashboards' }]
  if (pathname.startsWith('/explore')) return [{ text: 'Explore', url: '/explore' }]
  if (pathname.startsWith('/starred')) return [{ text: 'Starred', url: '/starred' }]
  m = pathname.match(/^\/section\/(.+)$/)
  if (m) {
    const r = findNode(m[1])
    if (r) {
      const out = []
      if (r.parent) out.push({ text: r.parent.text, url: r.parent.url })
      out.push({ text: r.node.text, url: r.node.url })
      return out
    }
  }
  return [{ text: 'Home', url: '/' }]
}
