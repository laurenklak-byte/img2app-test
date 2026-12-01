# img2app-test

An interactive, dark-themed observability dashboard app built with **Vite + React + Tailwind CSS v4**.
It recreates the layout and behaviour of a Grafana Play–style sandbox: a home dashboard, a dashboard
browser, and a banking executive dashboard whose stats, charts and legends recompute whenever the time
range changes. All data is generated client-side and is deterministic, so the same time range always
returns the same numbers.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run lint     # oxlint
```

## What's in it

| Area | Details |
| --- | --- |
| **App shell** | Top bar with breadcrumbs, search (`Ctrl/⌘+K` palette), help/new/workspace menus and an assistant chat drawer. A mega menu sidebar that docks/undocks, with expandable sections and starred dashboards. Keyboard shortcuts (`?` lists them). |
| **Home** (`/`) | Welcome banner, link tabs, featured contributor, "Visualization of the Month" (with a small choose-your-own-adventure quest that routes to dashboards), sortable top-contributors table and dashboard lists. |
| **Dashboards** (`/dashboards`) | Dismissible promo banner, recently viewed, search, tag/owner filters, starred / include panels / created-by-me toggles, folder and list views, sorting, expandable folders and folder pages. All filters live in the URL. |
| **Dashboards** (`/d/:uid`) | 24-column grid of stat, time series (lines, smooth, stacked bars), gauge, bar gauge, table, text and dashboard-list panels. Panel menus have view (`v`), inspect data/JSON with CSV download (`i`), share and explore. Drag across a chart to zoom in. |
| **Time picker** | Quick ranges with search, absolute From/To with date math (`now-6h`, `now/d`, …) and a calendar, copy/paste, recently used ranges, time zone and fiscal-year settings, shift back/forward, zoom out, and an auto-refresh interval picker. The range is synced to `?from=&to=&refresh=`. |
| **Explore** (`/explore`) | Multi-query metric explorer with a graph (lines, bars, points, stacked) and a data table. Opening "Explore" on a panel pre-fills its metric and range. |
| **Other pages** | Starred, Recently deleted, a page for every menu section, and a 404 page. |

## Project layout

```
src/
  components/   UI primitives, layout (top bar, mega menu, overlays), dashboard controls,
                charts (custom SVG time series) and panel renderers
  data/         dashboards, folders and navigation tree (mock API)
  lib/          time math and ticks, unit formatting, colors, seeded random, metric generators,
                panel data computation, storage helpers
  pages/        route components
  state/        app-wide state (stars, recents, time zone, menu, toasts) and the time-range hook
```

Preferences such as starred dashboards, recently viewed items, the time zone and the menu dock state
are kept in `localStorage`. Sign-in and editing actions show a notice instead of a form, because the
app is a read-only sandbox.
