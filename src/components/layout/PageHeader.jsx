import { Icon } from '../icons.jsx'

/** Standard page title block: icon tile, h1 and optional subtitle + actions. */
export default function PageHeader({ icon, title, subTitle, actions, children }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-[12px]">
        {icon && (
          <div className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[6px] bg-accent-bg text-accent">
            <Icon name={icon} size={20} />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-[24px] leading-[36px] font-semibold text-text">{title}</h1>
          {subTitle && <p className="mt-[13px] text-[14px] text-muted">{subTitle}</p>}
          {children}
        </div>
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  )
}
