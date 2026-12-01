import { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Icons } from './icons.jsx'

export function cx(...parts) {
  return parts.filter(Boolean).join(' ')
}

// ---------------------------------------------------------------------------
// Buttons

const VARIANTS = {
  primary: 'bg-[#ccd1d8] text-[#111217] hover:bg-[#dde1e6] border border-transparent',
  secondary: 'bg-secondary text-strong-text hover:bg-secondary-hover border border-medium',
  ghost: 'bg-transparent text-text hover:bg-hover/60 border border-transparent',
  destructive: 'bg-[#d10e5c] text-white hover:bg-[#e0226f] border border-transparent',
  link: 'bg-transparent text-link hover:underline border border-transparent px-0',
}

export function Button({ variant = 'secondary', size = 'md', icon, iconRight, className, children, ...props }) {
  const IconC = icon ? Icons[icon] : null
  const IconR = iconRight ? Icons[iconRight] : null
  const sizes = { sm: 'h-7 px-2 text-[13px] gap-1.5', md: 'h-8 px-3 text-[14px] gap-2', lg: 'h-10 px-4 text-[14px] gap-2' }
  return (
    <button
      type="button"
      className={cx('focus-ring inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap transition-colors disabled:opacity-50', VARIANTS[variant], sizes[size], className)}
      {...props}
    >
      {IconC && <IconC size={size === 'sm' ? 14 : 16} />}
      {children}
      {IconR && <IconR size={size === 'sm' ? 14 : 16} />}
    </button>
  )
}

export function IconButton({ icon, label, size = 16, className, tooltip = true, tooltipPlacement = 'bottom', ...props }) {
  const C = Icons[icon]
  const btn = (
    <button
      type="button"
      aria-label={label}
      className={cx('focus-ring inline-flex items-center justify-center rounded text-muted transition-colors hover:text-text hover:bg-hover/60', className)}
      {...props}
    >
      <C size={size} />
    </button>
  )
  if (!tooltip || !label) return btn
  return (
    <Tooltip content={label} placement={tooltipPlacement}>
      {btn}
    </Tooltip>
  )
}

/** Joined toolbar buttons, as in the dashboard controls bar. */
export function ToolbarGroup({ children, className }) {
  return <div className={cx('flex h-8 items-stretch overflow-hidden rounded-md border border-medium bg-panel [&>*+*]:border-l [&>*+*]:border-weak', className)}>{children}</div>
}

export function ToolbarButton({ icon, children, className, active, iconSize = 16, ...props }) {
  const C = icon ? Icons[icon] : null
  return (
    <button
      type="button"
      className={cx(
        'focus-ring flex items-center gap-2 px-2.5 text-[14px] font-medium text-text transition-colors hover:bg-hover/70',
        active && 'bg-hover/70',
        className,
      )}
      {...props}
    >
      {C && <C size={iconSize} />}
      {children}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Click-outside & popovers

export function useClickOutside(refs, onOutside, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const handler = (e) => {
      const list = Array.isArray(refs) ? refs : [refs]
      if (list.some((r) => r.current && r.current.contains(e.target))) return
      onOutside(e)
    }
    const esc = (e) => e.key === 'Escape' && onOutside(e)
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', esc)
    }
  }, [refs, onOutside, enabled])
}

/**
 * Dropdown anchored to a trigger. `trigger` is a render function receiving
 * ({ open, toggle }) so callers control their own trigger markup.
 */
export function Dropdown({ trigger, children, align = 'left', className, panelClassName, open: controlledOpen, onOpenChange }) {
  const [uncontrolled, setUncontrolled] = useState(false)
  const open = controlledOpen ?? uncontrolled
  const setOpen = useCallback(
    (v) => {
      if (onOpenChange) onOpenChange(v)
      if (controlledOpen === undefined) setUncontrolled(v)
    },
    [onOpenChange, controlledOpen],
  )
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [setOpen])
  useClickOutside(ref, close, open)
  return (
    <div ref={ref} className={cx('relative inline-flex', className)}>
      {trigger({ open, toggle: () => setOpen(!open), close })}
      {open && (
        <div
          className={cx(
            'animate-fade-in absolute top-full z-50 mt-1 rounded-md border border-weak bg-elevated py-1 shadow-[0_8px_24px_rgba(1,4,9,0.75)]',
            align === 'right' ? 'right-0' : 'left-0',
            panelClassName,
          )}
        >
          {typeof children === 'function' ? children({ close }) : children}
        </div>
      )}
    </div>
  )
}

export function MenuItem({ icon, children, onClick, checked, disabled, shortcut, description, className, danger }) {
  const C = icon ? Icons[icon] : null
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'flex w-full items-center gap-2.5 px-3 py-[7px] text-left text-[14px] whitespace-nowrap text-text transition-colors hover:bg-hover disabled:opacity-50 disabled:hover:bg-transparent',
        danger && 'text-[#ff5286]',
        className,
      )}
    >
      {checked !== undefined && <span className="flex w-4 justify-center">{checked && <Icons.check size={15} />}</span>}
      {C && <C size={16} className="shrink-0 text-muted" />}
      <span className="flex-1">
        {children}
        {description && <span className="block text-[12px] text-muted">{description}</span>}
      </span>
      {shortcut && <span className="ml-6 text-[12px] text-muted">{shortcut}</span>}
    </button>
  )
}

export function MenuDivider() {
  return <div className="my-1 h-px bg-weak" />
}

export function MenuGroupLabel({ children }) {
  return <div className="px-3 pt-1.5 pb-1 text-[12px] font-medium text-muted">{children}</div>
}

// ---------------------------------------------------------------------------
// Tooltip

export function Tooltip({ content, children, placement = 'bottom', delay = 350 }) {
  const [show, setShow] = useState(false)
  const timer = useRef(null)
  const wrap = useRef(null)
  const [pos, setPos] = useState(null)
  const enter = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const r = wrap.current?.getBoundingClientRect()
      if (r) setPos(r)
      setShow(true)
    }, delay)
  }
  const leave = () => {
    clearTimeout(timer.current)
    setShow(false)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  let style = {}
  if (pos) {
    if (placement === 'bottom') style = { left: pos.left + pos.width / 2, top: pos.bottom + 6, transform: 'translateX(-50%)' }
    else if (placement === 'top') style = { left: pos.left + pos.width / 2, top: pos.top - 6, transform: 'translate(-50%, -100%)' }
    else if (placement === 'left') style = { left: pos.left - 8, top: pos.top + pos.height / 2, transform: 'translate(-100%, -50%)' }
    else style = { left: pos.right + 8, top: pos.top + pos.height / 2, transform: 'translateY(-50%)' }
  }
  return (
    <span ref={wrap} className="inline-flex" onMouseEnter={enter} onMouseLeave={leave} onMouseDown={leave} onFocus={enter} onBlur={leave}>
      {children}
      {show &&
        content &&
        createPortal(
          <div
            role="tooltip"
            className="animate-fade-in pointer-events-none fixed z-[1000] max-w-xs rounded border border-weak bg-elevated px-2 py-1 text-[13px] whitespace-nowrap text-text shadow-[0_4px_12px_rgba(1,4,9,0.65)]"
            style={style}
          >
            {content}
          </div>,
          document.body,
        )}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Form controls

export function Checkbox({ checked, onChange, label, className, small = false }) {
  return (
    <label className={cx('inline-flex cursor-pointer items-center gap-2 text-text select-none', small ? 'text-[12px] font-semibold' : 'text-[14px] font-medium', className)}>
      <span
        className={cx(
          'flex h-4 w-4 items-center justify-center rounded-[3px] border transition-colors',
          checked ? 'border-[#3d71d9] bg-[#3d71d9]' : 'border-strong bg-[#141518] hover:border-[#5a5e66]',
        )}
      >
        {checked && <Icons.check size={12} strokeWidth={3} className="text-white" />}
      </span>
      <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

export function Input({ icon, className, inputClassName, suffix, invalid, ...props }) {
  const C = icon ? Icons[icon] : null
  return (
    <div
      className={cx(
        'flex h-8 items-center gap-2 rounded-md border bg-panel px-2 text-[14px] transition-colors focus-within:border-[#b6632a] focus-within:shadow-[0_0_0_1px_#b6632a]',
        invalid ? 'border-[#e73f54]' : 'border-medium',
        className,
      )}
    >
      {C && <C size={16} className="shrink-0 text-muted" />}
      <input className={cx('h-full min-w-0 flex-1 bg-transparent text-text outline-none placeholder:text-disabled', inputClassName)} {...props} />
      {suffix}
    </div>
  )
}

/** Custom select rendered as a dropdown list. options: [{value,label,description}] */
export function Select({ value, options, onChange, placeholder = 'Choose', icon, iconClassName, className, triggerClassName, multi = false, searchable = false, width }) {
  const [query, setQuery] = useState('')
  const C = icon ? Icons[icon] : null
  const selected = multi ? options.filter((o) => value?.includes(o.value)) : options.find((o) => o.value === value)
  const filtered = searchable && query ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())) : options
  const display = multi ? (selected.length ? selected.map((s) => s.label).join(', ') : null) : selected?.label
  return (
    <Dropdown
      className={cx('min-w-0', className)}
      panelClassName="w-full max-h-72 overflow-auto scrollbar-thin"
      onOpenChange={(o) => !o && setQuery('')}
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          style={width ? { width } : undefined}
          className={cx(
            'focus-ring flex h-8 w-full items-center gap-2 rounded-md border bg-panel px-2 text-left text-[14px] transition-colors',
            open ? 'border-[#b6632a] shadow-[0_0_0_1px_#b6632a]' : 'border-medium hover:border-strong',
            triggerClassName,
          )}
        >
          {C && <C size={16} className={cx('shrink-0', iconClassName || 'text-muted')} />}
          <span className={cx('min-w-0 flex-1 truncate', display ? 'text-text' : 'text-muted')}>{display || placeholder}</span>
          <Icons.chevronDown size={16} className={cx('shrink-0 text-muted transition-transform', open && 'rotate-180')} />
        </button>
      )}
    >
      {({ close }) => (
        <div>
          {searchable && (
            <div className="px-2 pt-1 pb-2">
              <Input autoFocus placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} className="h-7 text-[14px]" />
            </div>
          )}
          {filtered.length === 0 && <div className="px-3 py-2 text-[14px] text-muted">No options found</div>}
          {filtered.map((o) => {
            const isSel = multi ? value?.includes(o.value) : o.value === value
            return (
              <MenuItem
                key={String(o.value)}
                checked={multi ? isSel : undefined}
                className={cx(!multi && isSel && 'bg-hover/70')}
                description={o.description}
                onClick={() => {
                  if (multi) {
                    const next = isSel ? value.filter((v) => v !== o.value) : [...(value || []), o.value]
                    onChange(next)
                  } else {
                    onChange(o.value)
                    close()
                  }
                }}
              >
                {o.label}
                {o.count != null && <span className="ml-2 text-[12px] text-muted">({o.count})</span>}
              </MenuItem>
            )
          })}
          {multi && value?.length > 0 && (
            <>
              <MenuDivider />
              <MenuItem icon="times" onClick={() => onChange([])}>
                Clear selection
              </MenuItem>
            </>
          )}
        </div>
      )}
    </Dropdown>
  )
}

// ---------------------------------------------------------------------------
// Overlays

export function Modal({ title, onClose, children, width = 640, footer }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [onClose])
  return createPortal(
    <div className="fixed inset-0 z-[900] flex items-start justify-center bg-black/60 pt-[10vh]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-fade-in flex max-h-[80vh] max-w-[calc(100vw-32px)] flex-col rounded-lg border border-weak bg-elevated shadow-[0_8px_40px_rgba(1,4,9,0.8)]"
        style={{ width }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-weak px-4 py-3">
          <h2 className="text-[16px] font-medium text-strong-text">{title}</h2>
          <IconButton icon="times" label="Close" onClick={onClose} className="h-7 w-7" tooltip={false} />
        </div>
        <div className="scrollbar-thin min-h-0 flex-1 overflow-auto p-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-weak px-4 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function Drawer({ title, subtitle, onClose, children, width = 640, tabs, activeTab, onTabChange }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [onClose])
  return createPortal(
    <div className="fixed inset-0 z-[800]" onMouseDown={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <aside
        role="dialog"
        aria-label={title}
        className="absolute top-0 right-0 bottom-0 flex max-w-full flex-col border-l border-weak bg-elevated shadow-[-8px_0_32px_rgba(1,4,9,0.6)]"
        style={{ width }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="border-b border-weak px-4 pt-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="truncate text-[18px] font-medium text-strong-text">{title}</h2>
              {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
            </div>
            <IconButton icon="times" label="Close" onClick={onClose} className="h-7 w-7" tooltip={false} />
          </div>
          {tabs ? (
            <div className="mt-3 flex gap-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTabChange(t.id)}
                  className={cx('relative px-3 pt-1 pb-2.5 text-[14px] font-medium transition-colors', activeTab === t.id ? 'text-strong-text' : 'text-muted hover:text-text')}
                >
                  {t.label}
                  {activeTab === t.id && <span className="accent-bar absolute right-0 bottom-0 left-0 h-[3px] rounded-t" style={{ backgroundImage: 'linear-gradient(90deg,#f55f3e,#ff8833)' }} />}
                </button>
              ))}
            </div>
          ) : (
            <div className="h-3" />
          )}
        </div>
        <div className="scrollbar-thin min-h-0 flex-1 overflow-auto p-4">{children}</div>
      </aside>
    </div>,
    document.body,
  )
}

export function Badge({ children, color = 'blue', icon }) {
  const C = icon ? Icons[icon] : null
  const styles = {
    blue: 'text-badge-blue bg-badge-blue-bg border-[#2d4a85]',
    orange: 'text-accent bg-accent-bg border-[#5b3412]',
  }
  return (
    <span className={cx('inline-flex h-[22px] items-center gap-1 rounded-full border px-1.5 text-[13px] leading-none font-medium', styles[color])}>
      {C && <C size={13} />}
      {children}
    </span>
  )
}

export function TagChip({ name, onClick, color, active }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx('inline-flex h-5 items-center rounded-[3px] px-1.5 text-[12px] font-medium leading-none text-white transition-opacity hover:opacity-85', active && 'ring-1 ring-white/70')}
      style={{ background: color }}
    >
      {name}
    </button>
  )
}

export function EmptyState({ title, children, action, icon = 'search' }) {
  const C = Icons[icon]
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <C size={40} className="text-[#3a3d42]" />
      <h3 className="text-[16px] font-medium text-text">{title}</h3>
      {children && <div className="max-w-md text-[14px] text-muted">{children}</div>}
      {action}
    </div>
  )
}
