# Grafana-style Dashboards (Vite + React + Tailwind)

Interactive recreation of a dark-mode observability tool: home page, dashboard browser, and a
"Banking Executive Overview" dashboard with a working time-range picker.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build
```

- **Routes** (hash based): `#/` home, `#/dashboards` list, `#/d/<slug>` dashboard.
- **Sidebar**: expandable sections, dock/undock.
- **Dashboards list**: search, tag filter, starred, folder/list views, sort, recently viewed.
- **Time picker**: quick ranges, search, absolute/relative inputs (`now-6h`, `now/d`, `2026-01-31 08:00:00`),
  shift back/forward, zoom out, auto-refresh interval. Stat tiles, charts and legend tables recompute from
  deterministic mock data (`src/data.js`) for the selected range.
