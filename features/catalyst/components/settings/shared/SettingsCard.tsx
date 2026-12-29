import type { ReactNode } from 'react'

interface SettingsCardProps {
  title: string
  note?: string
  action?: ReactNode
  children: ReactNode
  /** The body reaches the card's edges, for tables. */
  flush?: boolean
}

/** One titled card. It is a size container, so its content follows the card's own width. */
export function SettingsCard({
  title,
  note,
  action,
  children,
  flush = false,
}: SettingsCardProps): JSX.Element {
  return (
    <section className="cat-card-edge @container min-w-0 overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-4 pb-3">
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">{title}</h3>
          {note && <p className="text-[12.5px] text-[var(--cat-ink-3)]">{note}</p>}
        </div>
        {action}
      </header>
      <div className={flush ? 'pb-1' : 'px-5 pb-5'}>{children}</div>
    </section>
  )
}
