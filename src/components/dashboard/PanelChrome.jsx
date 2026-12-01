import { useMeasure } from '../../hooks/useMeasure.js'
import { Icons } from '../icons.jsx'
import { Dropdown, MenuItem, MenuDivider, Tooltip, cx } from '../ui.jsx'

const NO_HEADER = new Set(['welcome', 'linktabs', 'featured', 'vizmonth'])

const CONTENT_PADDING = {
  stat: '',
  contributors: '',
  text: '',
  welcome: '',
  linktabs: '',
  featured: 'pt-[8px]',
  vizmonth: 'pt-[8px]',
  timeseries: 'px-[8px] pb-[8px]',
  gauge: 'px-[8px] pb-[8px]',
  bargauge: 'pb-[8px]',
  table: '',
  dashlist: '',
}

export function panelHasHeader(panel) {
  return !NO_HEADER.has(panel.type) && !!panel.title
}

export default function PanelChrome({ panel, loading, timeOverrideLabel, isViewing, highlighted, onView, onInspect, onExplore, onShare, onHover, children }) {
  const [ref, size] = useMeasure()
  const header = panelHasHeader(panel)
  const transparent = panel.transparent
  const menu = (
    <Dropdown
      align="right"
      panelClassName="w-56"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          aria-label={`Menu for panel ${panel.title || panel.type}`}
          onClick={toggle}
          className={cx(
            'flex h-7 w-7 items-center justify-center rounded text-text transition-all hover:bg-hover',
            open ? 'bg-hover opacity-100' : 'opacity-0 group-hover/panel:opacity-100 focus:opacity-100',
            !header && 'border border-weak bg-[#1a1e23]',
          )}
        >
          <Icons.menuVertical size={16} />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <MenuItem icon={isViewing ? 'arrowLeft' : 'eye'} shortcut="v" onClick={() => (close(), onView())}>
            {isViewing ? 'Back to dashboard' : 'View'}
          </MenuItem>
          <MenuItem icon="share" onClick={() => (close(), onShare())}>
            Share link
          </MenuItem>
          {panel.targets?.length > 0 && (
            <MenuItem icon="explore" onClick={() => (close(), onExplore())}>
              Explore
            </MenuItem>
          )}
          <MenuDivider />
          <MenuItem icon="info" shortcut="i" onClick={() => (close(), onInspect('data'))}>
            Inspect data
          </MenuItem>
          <MenuItem icon="json" onClick={() => (close(), onInspect('json'))}>
            Panel JSON
          </MenuItem>
        </>
      )}
    </Dropdown>
  )

  return (
    <section
      id={`panel-${panel.id}`}
      aria-label={panel.title || panel.type}
      onMouseEnter={() => onHover?.(panel.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cx(
        'group/panel relative flex h-full min-w-0 flex-col overflow-hidden rounded-[6px] transition-shadow',
        transparent ? 'border border-transparent' : 'border border-weak bg-panel',
        highlighted && 'shadow-[0_0_0_2px_#ff8833]',
      )}
    >
      {loading && <div className="panel-loading-bar z-20" />}
      {header ? (
        <header className="relative flex h-[39px] shrink-0 items-center gap-[8px] pr-[49px] pl-[12px]">
          <h2 className="min-w-0 truncate text-[14px] leading-tight font-medium text-text" title={panel.title}>
            {panel.title}
          </h2>
          {(panel.description || panel.links?.length > 0 || timeOverrideLabel) && (
          <div className="flex shrink-0 items-center gap-[8px]">
            {panel.description && (
              <Tooltip content={<span className="block max-w-[260px] whitespace-normal">{panel.description}</span>}>
                <span className="flex cursor-help text-text" aria-label="Panel description">
                  <Icons.info size={15} />
                </span>
              </Tooltip>
            )}
            {panel.links?.length > 0 && (
              <Tooltip content={panel.links[0].title}>
                <a href={panel.links[0].url} target="_blank" rel="noreferrer" className="flex text-text hover:text-strong-text" aria-label={panel.links[0].title}>
                  <Icons.external size={15} />
                </a>
              </Tooltip>
            )}
            {timeOverrideLabel && (
              <span className="flex items-center gap-[6px] text-[14px] font-medium whitespace-nowrap text-[#6f93d8]">
                <Icons.clock size={14} />
                {timeOverrideLabel}
              </span>
            )}
          </div>
          )}
          <div className="absolute top-[6px] right-[6px] z-10">{menu}</div>
        </header>
      ) : (
        <div className="absolute top-0 right-0 z-30">{menu}</div>
      )}
      <div className={cx('relative min-h-0 flex-1', CONTENT_PADDING[panel.type] ?? 'px-[8px] pb-[8px]')}>
        <div ref={ref} className="relative h-full w-full">
          {size.width > 0 && size.height > 0 && children(size)}
        </div>
      </div>
    </section>
  )
}
