// Mega menu navigation tree.
export const NAV = [
  { id: 'starred', text: 'Starred', icon: 'star', url: '/starred', dynamic: 'starred' },
  {
    id: 'dashboards',
    text: 'Dashboards',
    icon: 'dashboards',
    url: '/dashboards',
    subTitle: 'Create and manage dashboards to visualize your data',
    children: [
      { id: 'dashboards/playlists', text: 'Playlists', url: '/section/dashboards/playlists', subTitle: 'Groups of dashboards that are displayed in a sequence' },
      { id: 'dashboards/snapshots', text: 'Snapshots', url: '/section/dashboards/snapshots', subTitle: 'Interactive, publically available, point-in-time representations of dashboards' },
      { id: 'dashboards/library-panels', text: 'Library panels', url: '/section/dashboards/library-panels', subTitle: 'Reusable panels that can be added to multiple dashboards' },
      { id: 'dashboards/shared', text: 'Shared dashboards', url: '/section/dashboards/shared', subTitle: 'Manage your externally shared dashboards' },
      { id: 'dashboards/recently-deleted', text: 'Recently deleted', url: '/dashboards/recently-deleted', subTitle: 'Any items listed here for more than 30 days will be automatically deleted.' },
      { id: 'dashboards/reports', text: 'Reporting', url: '/section/dashboards/reports', subTitle: 'Send dashboards as PDF reports on a schedule' },
    ],
  },
  { id: 'pages', text: 'Pages', icon: 'pages', url: '/section/pages', badge: 'New!', subTitle: 'Build narrative pages that combine text, visualizations and links' },
  { id: 'explore', text: 'Explore', icon: 'explore', url: '/explore', subTitle: 'Explore your data' },
  {
    id: 'drilldown',
    text: 'Drilldown',
    icon: 'drilldown',
    url: '/section/drilldown',
    subTitle: 'Drill down into your data using queryless experiences',
    children: [
      { id: 'drilldown/metrics', text: 'Metrics', url: '/section/drilldown/metrics', subTitle: 'Queryless exploration of Prometheus-compatible metrics' },
      { id: 'drilldown/logs', text: 'Logs', url: '/section/drilldown/logs', subTitle: 'Visualize log volumes and patterns without writing LogQL' },
      { id: 'drilldown/traces', text: 'Traces', url: '/section/drilldown/traces', subTitle: 'Find the root cause of slow and failing requests' },
      { id: 'drilldown/profiles', text: 'Profiles', url: '/section/drilldown/profiles', subTitle: 'Analyze CPU and memory profiles' },
    ],
  },
  {
    id: 'ai',
    text: 'AI',
    icon: 'ai',
    url: '/section/ai',
    subTitle: 'AI powered features that help you understand your systems',
    children: [
      { id: 'ai/assistant', text: 'Assistant', url: '/section/ai/assistant', subTitle: 'Chat with an agent that knows your dashboards and data' },
      { id: 'ai/investigations', text: 'Investigations', url: '/section/ai/investigations', subTitle: 'Automated root-cause investigations' },
    ],
  },
  {
    id: 'alerts',
    text: 'Alerts & IRM',
    icon: 'alerts',
    url: '/section/alerts',
    subTitle: 'Alerting, incident response and on-call management',
    children: [
      { id: 'alerts/alerting', text: 'Alerting', url: '/section/alerts/alerting', subTitle: 'Learn about problems in your systems moments after they occur' },
      { id: 'alerts/irm', text: 'IRM', url: '/section/alerts/irm', subTitle: 'Incident response and on-call schedules' },
      { id: 'alerts/slo', text: 'SLO', url: '/section/alerts/slo', subTitle: 'Service level objectives and error budgets' },
    ],
  },
  {
    id: 'ml',
    text: 'Machine learning',
    icon: 'ml',
    url: '/section/ml',
    subTitle: 'Forecasting, outlier detection and anomaly alerts',
    children: [
      { id: 'ml/forecasts', text: 'Metric forecasts', url: '/section/ml/forecasts', subTitle: 'Predict future values of your metrics' },
      { id: 'ml/outliers', text: 'Outlier detection', url: '/section/ml/outliers', subTitle: 'Find series that behave differently from their peers' },
    ],
  },
  {
    id: 'testing',
    text: 'Testing & synthetics',
    icon: 'testing',
    url: '/section/testing',
    subTitle: 'Optimize performance with k6 and Synthetic Monitoring insights',
    children: [
      { id: 'testing/performance', text: 'Performance', url: '/section/testing/performance', subTitle: 'Load testing with k6' },
      { id: 'testing/synthetics', text: 'Synthetics', url: '/section/testing/synthetics', subTitle: 'Proactively monitor endpoints from probes worldwide' },
    ],
  },
  {
    id: 'observability',
    text: 'Observability',
    icon: 'observability',
    url: '/section/observability',
    subTitle: 'Monitor infrastructure and applications',
    children: [
      { id: 'observability/application', text: 'Application', url: '/section/observability/application', subTitle: 'Service inventory, RED metrics and service maps' },
      { id: 'observability/frontend', text: 'Frontend', url: '/section/observability/frontend', subTitle: 'Real user monitoring for web applications' },
      { id: 'observability/kubernetes', text: 'Kubernetes', url: '/section/observability/kubernetes', subTitle: 'Clusters, nodes, workloads and costs' },
      { id: 'observability/cloud', text: 'Cloud provider', url: '/section/observability/cloud', subTitle: 'AWS, Azure and Google Cloud monitoring' },
      { id: 'observability/databases', text: 'Databases', url: '/section/observability/databases', subTitle: 'Query performance insights' },
    ],
  },
  {
    id: 'connections',
    text: 'Connections',
    icon: 'connections',
    url: '/section/connections',
    subTitle: 'Browse and create new connections',
    children: [
      { id: 'connections/add', text: 'Add new connection', url: '/section/connections/add', subTitle: 'Browse integrations and data sources' },
      { id: 'connections/datasources', text: 'Data sources', url: '/section/connections/datasources', subTitle: 'View and manage your connected data source connections' },
    ],
  },
  {
    id: 'apps',
    text: 'More apps',
    icon: 'apps',
    url: '/section/apps',
    subTitle: 'App plugins that extend the experience',
    children: [
      { id: 'apps/plugins', text: 'Plugin catalog', url: '/section/apps/plugins', subTitle: 'Extend the experience with plugins' },
      { id: 'apps/recorded-queries', text: 'Recorded queries', url: '/section/apps/recorded-queries', subTitle: 'Periodically run and store query results' },
    ],
  },
  {
    id: 'admin',
    text: 'Administration',
    icon: 'admin',
    url: '/section/admin',
    subTitle: 'Organization: Manage users, teams, plugins and settings',
    children: [
      { id: 'admin/general', text: 'General', url: '/section/admin/general', subTitle: 'Manage default preferences and settings' },
      { id: 'admin/plugins', text: 'Plugins and data', url: '/section/admin/plugins', subTitle: 'Install plugins and define relationships between data' },
      { id: 'admin/access', text: 'Users and access', url: '/section/admin/access', subTitle: 'Configure access for individual users, teams and service accounts' },
      { id: 'admin/auth', text: 'Authentication', url: '/section/admin/auth', subTitle: 'Manage your auth settings and configure single sign-on' },
    ],
  },
]

export function findNode(id, nodes = NAV, parent = null) {
  for (const n of nodes) {
    if (n.id === id) return { node: n, parent }
    if (n.children) {
      const r = findNode(id, n.children, n)
      if (r) return r
    }
  }
  return null
}

/** Best-matching nav item for a pathname (used to highlight the active section). */
export function activeNavId(pathname) {
  if (pathname === '/' || pathname.startsWith('/d/') || pathname.startsWith('/dashboards')) return 'dashboards'
  if (pathname.startsWith('/explore')) return 'explore'
  if (pathname.startsWith('/starred')) return 'starred'
  const m = pathname.match(/^\/section\/([^/]+)/)
  if (m) return m[1]
  return null
}
