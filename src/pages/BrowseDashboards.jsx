import { Fragment, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { PageSurface } from '../components/layout/AppLayout.jsx'
import { Icons } from '../components/icons.jsx'
import { Button, Checkbox, EmptyState, Input, Select, TagChip, Tooltip, cx } from '../components/ui.jsx'
import { useAppState } from '../state/AppState.jsx'
import { DASHBOARDS, FOLDERS, VIRTUAL_FOLDERS, getDashboard, getFolder, dashboardUrl, folderUrl, allTags, allOwners } from '../data/dashboards.js'
import { tagColor } from '../lib/color.js'

const SORTS = [
  { value: 'alpha-asc', label: 'Alphabetically (A–Z)' },
  { value: 'alpha-desc', label: 'Alphabetically (Z–A)' },
  { value: 'created-desc', label: 'Recently created' },
  { value: 'updated-desc', label: 'Recently updated' },
]

function sortItems(items, sort) {
  const s = [...items]
  const name = (i) => i.title.toLowerCase()
  if (sort === 'alpha-desc') s.sort((a, b) => name(b).localeCompare(name(a)))
  else if (sort === 'created-desc') s.sort((a, b) => (b.created || '').localeCompare(a.created || ''))
  else if (sort === 'updated-desc') s.sort((a, b) => (b.updated || '').localeCompare(a.updated || ''))
  else s.sort((a, b) => name(a).localeCompare(name(b)))
  return s
}

// ---------------------------------------------------------------------------
const MINI = {
  purple: 'linear-gradient(120deg,#7b2fbe,#a347d6)',
  blue: 'linear-gradient(120deg,#2b4fb5,#4268c9)',
  orange: 'linear-gradient(120deg,#e0581c,#ef7a2c)',
}

function MiniPanel({ x, y, w, h, title, children, bg }) {
  return (
    <div className="absolute overflow-hidden rounded-[1.5px] bg-[#181b1f]" style={{ left: x, top: y, width: w, height: h }}>
      {title && <div className="truncate px-[2px] pt-[1px] text-[3.5px] leading-[5px] text-[#c8ccd2]">{title}</div>}
      <div className="absolute right-[1px] bottom-[1px] left-[1px] flex items-center justify-center rounded-[1px] font-semibold text-white" style={{ top: title ? 7 : 1, background: bg }}>
        {children}
      </div>
    </div>
  )
}

function MiniMap() {
  return (
    <svg viewBox="0 0 120 72" preserveAspectRatio="none" className="h-full w-full">
      <rect width="120" height="72" fill="#a9d6ee" />
      <g fill="#efe9c4" stroke="#d9cf9c" strokeWidth="0.3">
        <path d="M0,8 L10,4 L22,6 L30,12 L28,20 L22,24 L18,30 L12,28 L6,22 L0,20 Z" />
        <path d="M18,30 L23,33 L21,36 Z" />
        <path d="M22,36 L30,38 L36,44 L34,54 L28,64 L24,71 L22,60 L20,48 Z" fill="#d8e3b0" />
        <path d="M52,8 L62,4 L72,6 L70,14 L62,18 L56,20 L52,16 Z" />
        <path d="M54,22 L66,20 L74,24 L80,30 L78,40 L72,50 L66,58 L62,58 L60,48 L56,40 L50,34 L50,26 Z" fill="#e9dfa8" />
        <path d="M80,48 L82,46 L83,52 L81,54 Z" />
        <path d="M72,6 L90,2 L110,4 L120,8 L120,30 L110,32 L100,30 L94,36 L86,30 L80,24 L74,20 L72,14 Z" />
        <path d="M76,26 L86,30 L82,36 L78,32 Z" fill="#e9dfa8" />
      </g>
      <g fill="#b07ad8" opacity="0.55">
        {[[12,14],[20,18],[8,12],[26,42],[30,50],[58,12],[64,10],[66,14],[60,30],[70,34],[64,44],[84,12],[96,16],[104,10],[112,20],[90,22],[14,22],[56,16],[100,26]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={1.6 + (i % 3) * 0.6} />
        ))}
      </g>
    </svg>
  )
}

function PromoThumb() {
  const lines = (n, cls) =>
    Array.from({ length: n }).map((_, i) => (
      <div key={i} className="flex items-center gap-[2px]">
        {cls}
        <span className="h-[1.5px] flex-1 rounded bg-[#4a4f57]" style={{ maxWidth: `${70 + ((i * 37) % 30)}%` }} />
      </div>
    ))
  const spark = 'M0,10 L4,6 L6,9 L9,3 L12,8 L15,5 L18,9 L21,2 L24,7 L27,4 L30,8 L33,3 L36,9 L39,5 L42,8 L45,2 L48,7'
  return (
    <div className="relative h-[124px] w-[240px] shrink-0 overflow-hidden rounded-[3px] bg-[#0f1115]" aria-hidden="true">
      <MiniPanel x={0} y={1} w={48} h={24} title="Total requests" bg={MINI.purple}>
        <svg viewBox="0 0 48 12" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[60%] w-full opacity-60">
          <path d={spark} fill="none" stroke="#fff" strokeWidth="0.6" />
        </svg>
        <span className="relative text-[6px]">1.06<span className="text-[4px]"> Mil</span></span>
      </MiniPanel>
      <MiniPanel x={0} y={27} w={48} h={24} title="Realtime visitors" bg={MINI.purple}>
        <span className="text-[9px]">1</span>
      </MiniPanel>
      <div className="absolute overflow-hidden rounded-[1.5px] bg-[#181b1f]" style={{ left: 50, top: 1, width: 69, height: 50 }}>
        <div className="truncate px-[2px] pt-[1px] text-[3.5px] leading-[5px] text-[#c8ccd2]">Requests per status code</div>
        <div className="absolute inset-x-[1px] top-[7px] bottom-[1px] grid grid-rows-2 gap-[1px]">
          <div className="grid grid-cols-3 gap-[1px]">
            {['2.73', '2.23', '4.79'].map((v) => (
              <div key={v} className="flex items-center justify-center rounded-[1px] text-[6px] font-semibold text-white" style={{ background: MINI.blue }}>
                {v}
                <span className="text-[4px]">K</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-[1px]">
            {['132', '1'].map((v) => (
              <div key={v} className="flex items-center rounded-[1px] pl-[3px] text-[8px] font-semibold text-white" style={{ background: MINI.blue }}>
                {v}
              </div>
            ))}
          </div>
        </div>
      </div>
      <MiniPanel x={121} y={1} w={28} h={24} title="NGINX logs" bg={MINI.orange}>
        <span className="text-[6px]">353<span className="text-[4px]"> MB</span></span>
      </MiniPanel>
      <MiniPanel x={121} y={27} w={28} h={24} title="# NGINX logs" bg={MINI.orange}>
        <span className="text-[7px]">269<span className="text-[4px]"> K</span></span>
      </MiniPanel>
      <MiniPanel x={151} y={1} w={28} h={24} title="Total Bytes" bg={MINI.purple}>
        <span className="text-[6px]">2.56<span className="text-[4px]"> GB</span></span>
      </MiniPanel>
      <MiniPanel x={151} y={27} w={28} h={24} title="% of 4xx" bg={MINI.purple}>
        <span className="text-[5px]">No data</span>
      </MiniPanel>
      <div className="absolute space-y-[3px] overflow-hidden rounded-[1.5px] bg-[#181b1f] p-[3px]" style={{ left: 181, top: 1, width: 59, height: 24 }}>
        {lines(4, <span className="h-[2px] w-[2px] rounded-[0.5px] bg-[#6e9fff]" />)}
      </div>
      <MiniPanel x={181} y={27} w={59} h={24} title="% of requests by Googlebot" bg={MINI.purple}>
        <span className="text-[9px]">0.237<span className="text-[5px]">%</span></span>
      </MiniPanel>
      <div className="absolute overflow-hidden rounded-[1.5px] bg-[#181b1f]" style={{ left: 0, top: 53, width: 119, height: 71 }}>
        <div className="truncate px-[2px] pt-[1px] text-[3.5px] leading-[5px] text-[#c8ccd2]">Requests per Country</div>
        <div className="absolute inset-x-[1px] top-[7px] bottom-[1px] overflow-hidden rounded-[1px]">
          <MiniMap />
        </div>
      </div>
      <div className="absolute overflow-hidden rounded-[1.5px] bg-[#181b1f] px-[3px]" style={{ left: 121, top: 53, width: 28, height: 71 }}>
        <div className="truncate pt-[1px] text-[3.5px] leading-[5px] text-[#c8ccd2]">Top Countries</div>
        <div className="mt-[2px] space-y-[3.6px]">
          {['IO', 'BR', 'FR', 'GB', 'IQ', 'PK', 'RU', 'SG', 'US', 'CN'].map((c) => (
            <div key={c} className="border-b border-[#24272c] pb-[1px] text-center text-[3px] leading-[3px] text-[#9da3ab]">
              {c}
            </div>
          ))}
        </div>
      </div>
      <div className="absolute overflow-hidden rounded-[1.5px] bg-[#181b1f] px-[3px]" style={{ left: 151, top: 53, width: 89, height: 71 }}>
        <div className="truncate pt-[1px] text-[3.5px] leading-[5px] text-[#c8ccd2]">Recent requests</div>
        <div className="mt-[3px] space-y-[3.2px]">
          {lines(
            12,
            <>
              <span className="h-[2px] w-[2px] rounded-[0.5px] bg-[#8ab8ff]" />
              <span className="h-[1.5px] w-[5px] rounded bg-[#5b8de0]" />
            </>,
          )}
        </div>
      </div>
    </div>
  )
}

function PromoBanner({ onClose }) {
  return (
    <div className="relative mt-[22px] mr-[29px] ml-[25px] flex shrink-0 items-start gap-[24px] rounded-[8px] border border-[#1a253b] bg-[#101623] py-[8px] pr-[48px] pl-[17px]">
      <PromoThumb />
      <div className="min-w-0 pt-[11px]">
        <h2 className="text-[14.5px] font-semibold text-[#d2dff9]">Your Data Deserves Better Than a Spreadsheet</h2>
        <p className="mt-[16px] text-[14px] text-muted">Metrics, logs, traces, and more, all in one place, all in real time. Grafana Dashboards turn your data into answers you can actually see.</p>
        <a
          href="https://grafana.com/auth/sign-up/create-user"
          target="_blank"
          rel="noreferrer"
          className="mt-[18px] inline-flex h-[27px] items-center gap-[8px] rounded-[5px] bg-[#d5d9df] px-[12px] text-[14px] font-medium text-[#0b0c0e] transition-colors hover:bg-white"
        >
          Create free account <Icons.external size={15} />
        </a>
      </div>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute top-[9px] right-[9px] rounded p-1 text-text hover:bg-hover">
        <Icons.times size={16} />
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------
function RecentlyViewed() {
  const { recent, clearRecent } = useAppState()
  const [open, setOpen] = useState(true)
  const items = recent.map((u) => getDashboard(u)).filter(Boolean).slice(0, 5)
  if (!items.length) return null
  return (
    <section className="mt-[17px]">
      <div className="flex h-[30px] items-center justify-between">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex items-center gap-[10px] pl-[2px] text-[14px] font-medium text-[#dbdee3]">
          <Icons.chevronDown size={15} className={cx('transition-transform', !open && '-rotate-90')} />
          Recently viewed
        </button>
        <button type="button" onClick={clearRecent} className="flex items-center gap-[12px] rounded px-2 py-1 text-[14px] font-medium text-[#b1b6be] hover:bg-hover hover:text-text">
          <Icons.times size={12} /> Clear history
        </button>
      </div>
      {open && (
        <div className="mt-[6px] grid grid-cols-[repeat(auto-fill,minmax(234px,234px))] gap-[16px]">
          {items.map((d) => {
            const f = getFolder(d.folderUid)
            return (
              <Link key={d.uid} to={dashboardUrl(d)} className="block h-[63px] rounded-[8px] border border-weak bg-panel px-[16px] pt-[8px] transition-colors hover:border-medium hover:bg-[#16181d]">
                <div className="truncate text-[14px] leading-[20px] text-text">{d.title}</div>
                <div className="mt-[5px] flex items-center gap-[6px] text-[12px] text-muted">
                  <Icons.folder size={13} />
                  <span className="truncate">{f?.title ?? 'Dashboards'}</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
function TagList({ tags, onTag, activeTags }) {
  return (
    <div className="flex flex-wrap gap-[4px]">
      {tags.map((t) => (
        <TagChip key={t} name={t} color={tagColor(t)} active={activeTags.includes(t)} onClick={(e) => (e.preventDefault(), e.stopPropagation(), onTag(t))} />
      ))}
    </div>
  )
}

function Row({ depth = 0, expandable, expanded, onToggle, icon, iconClass, title, url, tags, location, onTag, activeTags, isFolder, showLocation, panelOf }) {
  const C = Icons[icon]
  return (
    <div className="group flex h-[36px] items-center border-b border-weak text-[14px] hover:bg-hover/30">
      <div className="flex min-w-0 items-center" style={{ width: showLocation ? '40%' : '60.5%', paddingLeft: 4 + depth * 20 }}>
        {expandable ? (
          <button type="button" aria-label={expanded ? `Collapse folder ${title}` : `Expand folder ${title}`} onClick={onToggle} className="mr-[3px] flex h-6 w-6 shrink-0 items-center justify-center rounded text-text hover:bg-hover">
            <Icons.chevronRight size={15} className={cx('transition-transform', expanded && 'rotate-90')} />
          </button>
        ) : (
          <span className="mr-[3px] w-6 shrink-0" />
        )}
        <C size={16} className={cx('mr-[7px] shrink-0', iconClass || 'text-text')} />
        {url ? (
          <Link to={url} className="truncate text-text hover:text-strong-text hover:underline">
            {title}
          </Link>
        ) : (
          <button type="button" onClick={onToggle} className="truncate text-left text-text">
            {title}
          </button>
        )}
        {panelOf && <span className="ml-2 truncate text-[12px] text-muted">in {panelOf}</span>}
      </div>
      {showLocation && (
        <div className="flex min-w-0 items-center gap-[6px] pr-3 text-[14px] text-muted" style={{ width: '22%' }}>
          {location && (
            <>
              <Icons.folder size={14} className="shrink-0" />
              <span className="truncate">{location}</span>
            </>
          )}
        </div>
      )}
      <div className="min-w-0 flex-1 pr-3">{tags && <TagList tags={tags} onTag={onTag} activeTags={activeTags} />}</div>
      {isFolder && null}
    </div>
  )
}

function FolderTree({ folders, onTag, activeTags, sort }) {
  const [expanded, setExpanded] = useState(() => new Set())
  const toggle = (uid) =>
    setExpanded((p) => {
      const n = new Set(p)
      if (n.has(uid)) n.delete(uid)
      else n.add(uid)
      return n
    })
  return (
    <>
      {folders.map((f) => {
        const isVirtual = f.uid.startsWith('__')
        const open = expanded.has(f.uid)
        const children = isVirtual ? [] : sortItems(DASHBOARDS.filter((d) => d.folderUid === f.uid), sort)
        return (
          <Fragment key={f.uid}>
            <Row
              expandable
              expanded={open}
              onToggle={() => toggle(f.uid)}
              icon={isVirtual ? f.icon : open ? 'folderOpen' : 'folder'}
              iconClass={undefined}
              title={f.title}
              url={isVirtual ? null : folderUrl(f)}
              onTag={onTag}
              activeTags={activeTags}
              isFolder
            />
            {open && children.length === 0 && (
              <div className="flex h-[36px] items-center border-b border-weak pl-[68px] text-[14px] text-muted italic">No items</div>
            )}
            {open &&
              children.map((d) => (
                <Row key={d.uid} depth={1} icon="dashboard" title={d.title} url={dashboardUrl(d)} tags={d.tags} onTag={onTag} activeTags={activeTags} />
              ))}
          </Fragment>
        )
      })}
    </>
  )
}

// ---------------------------------------------------------------------------
export default function BrowseDashboards() {
  const { folderUid } = useParams()
  const folder = folderUid ? getFolder(folderUid) : null
  const { promoDismissed, dismissPromo, starred } = useAppState()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const query = params.get('query') || ''
  const tags = params.getAll('tag')
  const owner = params.get('owner') || ''
  const includePanels = params.has('panels')
  const onlyStarred = params.has('starred')
  const createdByMe = params.has('mine')
  const sort = params.get('sort') || ''
  const layout = params.get('layout') || (sort ? 'list' : 'folders')
  const [qInput, setQInput] = useState(query)

  useEffect(() => {
    document.title = folder ? `${folder.title} - Dashboards - Grafana` : 'Dashboards - Grafana'
  }, [folder])

  // debounce query → URL
  useEffect(() => {
    const id = setTimeout(() => {
      if (qInput !== query) update((p) => (qInput ? p.set('query', qInput) : p.delete('query')))
    }, 200)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qInput])

  function update(fn) {
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev)
        fn(p)
        return p
      },
      { replace: true },
    )
  }

  const toggleFlag = (key) => (v) => update((p) => (v ? p.set(key, '') : p.delete(key)))
  const addTag = (t) => update((p) => !p.getAll('tag').includes(t) && p.append('tag', t))
  const setTags = (list) =>
    update((p) => {
      p.delete('tag')
      list.forEach((t) => p.append('tag', t))
    })

  const filtering = !!(query || tags.length || owner || onlyStarred || createdByMe)
  const flat = filtering || layout === 'list'

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    let dashes = DASHBOARDS.filter((d) => !folder || d.folderUid === folder.uid)
    if (tags.length) dashes = dashes.filter((d) => tags.every((t) => d.tags.includes(t)))
    if (owner) dashes = dashes.filter((d) => d.owner === owner)
    if (onlyStarred) dashes = dashes.filter((d) => starred.includes(d.uid))
    if (createdByMe) dashes = []
    const items = []
    if (!tags.length && !onlyStarred && !createdByMe && !owner && !folder) {
      for (const f of FOLDERS) if (!q || f.title.toLowerCase().includes(q)) items.push({ kind: 'folder', title: f.title, url: folderUrl(f), uid: f.uid })
    }
    for (const d of dashes) {
      if (!q || d.title.toLowerCase().includes(q) || d.tags.some((t) => t.includes(q))) items.push({ kind: 'dashboard', title: d.title, url: dashboardUrl(d), tags: d.tags, location: getFolder(d.folderUid)?.title, created: d.created, updated: d.updated })
      if (includePanels && q) {
        for (const p of d.panels) {
          if (p.title && p.title.toLowerCase().includes(q)) items.push({ kind: 'panel', title: p.title, url: `${dashboardUrl(d)}?viewPanel=${p.id}`, location: getFolder(d.folderUid)?.title, panelOf: d.title })
        }
      }
    }
    const folders = items.filter((i) => i.kind === 'folder')
    const rest = sortItems(
      items.filter((i) => i.kind !== 'folder'),
      sort || 'alpha-asc',
    )
    return [...sortItems(folders, sort || 'alpha-asc'), ...rest]
  }, [query, tags, owner, onlyStarred, createdByMe, includePanels, sort, starred, folder])

  const tagOptions = allTags().map((t) => ({ value: t.term, label: t.term, count: t.count }))
  const ownerOptions = allOwners().map((o) => ({ value: o, label: o }))

  const clearAll = () => {
    setQInput('')
    setParams(new URLSearchParams(), { replace: true })
  }

  const folderDashboards = folder ? sortItems(DASHBOARDS.filter((d) => d.folderUid === folder.uid), sort || 'alpha-asc') : []

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {!folder && !promoDismissed && <PromoBanner onClose={dismissPromo} />}
      <PageSurface className={cx(!folder && !promoDismissed && 'mt-[25px] ml-[5px]')}>
        <div className="flex min-h-[560px] flex-1 flex-col pt-[32px] pr-[42px] pb-[16px] pl-[32px]">
          {/* header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-[12px]">
              <div className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[6px] bg-accent-bg text-accent">
                {folder ? <Icons.folder size={20} /> : <Icons.dashboards size={20} />}
              </div>
              <h1 className="text-[24px] leading-[36px] font-semibold text-text">{folder ? folder.title : 'Dashboards'}</h1>
            </div>
            <div className="flex shrink-0 gap-2">
              {folder && (
                <Button icon="arrowLeft" onClick={() => navigate('/dashboards')}>
                  All dashboards
                </Button>
              )}
              <Button variant="secondary" onClick={() => navigate('/dashboards/recently-deleted')} className="h-[27px] border-transparent bg-[#24272b] text-[14px] font-semibold">
                Recently deleted
              </Button>
            </div>
          </div>
          <p className="mt-[10px] text-[14px] text-muted">
                  {folder ? (
                    <>
                      Folder · Owned by <span className="text-text">{folder.owner}</span> · {folderDashboards.length} dashboard{folderDashboards.length === 1 ? '' : 's'}
                    </>
                  ) : (
                    'Create and manage dashboards to visualize your data'
                  )}
          </p>

          {!folder && <RecentlyViewed />}

          {/* search + filters */}
          <div className={folder ? 'mt-[28px]' : 'mt-[24px]'}>
            <Input
              icon="search"
              placeholder={folder ? `Search in ${folder.title}` : 'Search for dashboards and folders'}
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              aria-label="Search for dashboards and folders"
              className="h-[28px]"
              suffix={
                qInput && (
                  <button type="button" aria-label="Clear search" onClick={() => setQInput('')} className="text-muted hover:text-text">
                    <Icons.times size={14} />
                  </button>
                )
              }
            />
            <div className="mt-[9px] flex flex-wrap items-center gap-x-[8px] gap-y-2">
              <Select multi searchable icon="tag" placeholder="Filter by tag" value={tags} options={tagOptions} onChange={setTags} className="w-[180px]" triggerClassName="h-[27px]" width={180} />
              <Select
                icon="alertCircle"
                placeholder="Filter by owner"
                value={owner}
                options={ownerOptions}
                onChange={(v) => update((p) => (v && v !== owner ? p.set('owner', v) : p.delete('owner')))}
                className="w-[180px]"
                iconClassName="text-[#de5460]"
                triggerClassName="h-[27px]"
                width={180}
              />
              <Checkbox className="ml-[6px]" small checked={includePanels} onChange={toggleFlag('panels')} label="Include panels" />
              <Checkbox className="ml-[4px]" small checked={onlyStarred} onChange={toggleFlag('starred')} label="Starred" />
              <Checkbox className="ml-[4px]" small checked={createdByMe} onChange={toggleFlag('mine')} label="Created by me" />
              <div className="ml-auto flex items-center gap-[16px]">
                <div className="flex h-[30px] items-center rounded-[6px] border border-weak bg-panel p-[2px]" role="radiogroup" aria-label="View as">
                  <Tooltip content="View as folders">
                    <button type="button" role="radio" aria-checked={!flat} aria-label="View as folders" onClick={() => update((p) => (p.delete('layout'), p.delete('sort')))} className={cx('flex h-[24px] w-[32px] items-center justify-center rounded-[4px]', !flat ? 'bg-[#1b1c1f] text-accent' : 'text-muted hover:text-text')}>
                      <Icons.folder size={15} />
                    </button>
                  </Tooltip>
                  <Tooltip content="View as list">
                    <button type="button" role="radio" aria-checked={flat} aria-label="View as list" onClick={() => update((p) => p.set('layout', 'list'))} className={cx('flex h-[24px] w-[32px] items-center justify-center rounded-[4px]', flat ? 'bg-[#1b1c1f] text-accent' : 'text-muted hover:text-text')}>
                      <Icons.list size={15} />
                    </button>
                  </Tooltip>
                </div>
                <Select icon="sort" placeholder="Sort" value={sort} options={SORTS} onChange={(v) => update((p) => p.set('sort', v))} className="w-[224px]" width={224} />
              </div>
            </div>
          </div>

          {/* results */}
          <div className="mt-[11px] flex min-h-[240px] flex-1 flex-col">
            <div className="flex h-[32px] shrink-0 items-center border-b border-weak text-[14px] font-medium text-text">
              <div className="pl-[32px]" style={{ width: flat ? '40%' : '60.5%' }}>
                Name
              </div>
              {flat && <div style={{ width: '22%' }}>Location</div>}
              <div className="flex-1">Tags</div>
            </div>
            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
              {flat ? (
                results.length ? (
                  results.map((i) => (
                    <Row
                      key={`${i.kind}-${i.url}`}
                      icon={i.kind === 'folder' ? 'folder' : i.kind === 'panel' ? 'lineChart' : 'dashboard'}
                      title={i.title}
                      url={i.url}
                      tags={i.tags}
                      location={i.location}
                      panelOf={i.panelOf}
                      onTag={addTag}
                      activeTags={tags}
                      showLocation
                    />
                  ))
                ) : (
                  <EmptyState title="No results found for your query" action={<Button onClick={clearAll}>Clear search and filters</Button>}>
                    {createdByMe ? 'You have not created any dashboards yet. Sign in to create dashboards.' : 'Try a different search term or remove some filters.'}
                  </EmptyState>
                )
              ) : folder ? (
                folderDashboards.map((d) => <Row key={d.uid} icon="dashboard" title={d.title} url={dashboardUrl(d)} tags={d.tags} onTag={addTag} activeTags={tags} />)
              ) : (
                <FolderTree folders={[...VIRTUAL_FOLDERS, ...FOLDERS]} onTag={addTag} activeTags={tags} sort={sort || 'alpha-asc'} />
              )}
            </div>
          </div>
        </div>
      </PageSurface>
    </div>
  )
}
