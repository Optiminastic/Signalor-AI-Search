import type { ReactNode } from 'react'

interface OutcomesHeaderProps {
  title: string
  subtitle: string
  isSample: boolean
  /** Controls on the right (filters). */
  children?: ReactNode
}

/** View title, a "Sample data" badge while on sample data, and controls on the right. */
export function OutcomesHeader({
  title,
  subtitle,
  isSample,
  children,
}: OutcomesHeaderProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="flex items-center gap-2.5">
          <h2 className="text-[17px] font-semibold tracking-tight text-[var(--cat-ink)]">
            {title}
          </h2>
          {isSample && (
            <span className="rounded-md bg-[var(--cat-hover)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--cat-ink-2)]">
              Sample data
            </span>
          )}
        </div>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}
