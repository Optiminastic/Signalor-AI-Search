import type { ReactNode } from 'react'

interface OverviewHeaderProps {
  brand: string
  /** Date of the latest analysis, already formatted; omitted when there is none. */
  lastAnalysed?: string
  /** A small tag beside the title, e.g. "Sample data". */
  badge?: string
  /** The toolbar beside the title (wraps under it on narrow screens). */
  toolbar: ReactNode
}

/** Page title, what it shows, and the toolbar. */
export function OverviewHeader({
  brand,
  lastAnalysed,
  badge,
  toolbar,
}: OverviewHeaderProps): JSX.Element {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-1">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[20px] font-semibold tracking-tight text-[var(--cat-ink)]">
            Overview
          </h1>
          {badge && (
            <span className="rounded-md bg-[var(--cat-hover)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--cat-ink-2)]">
              {badge}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          How AI engines see {brand}
          {lastAnalysed && <> · last analysed {lastAnalysed}</>}
        </p>
      </div>
      {toolbar}
    </header>
  )
}
