import type { ReactNode } from 'react'

interface DashPageHeaderProps {
  title: string
  text: string
  toolbar?: ReactNode
}

/**
 * The dashboard's page header, with its "Sample data" tag. The title is not a
 * heading here: the landing page keeps its one main heading.
 */
export function DashPageHeader({ title, text, toolbar }: DashPageHeaderProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-1">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <p className="text-[20px] font-semibold tracking-tight text-[var(--cat-ink)]">{title}</p>
          <span className="rounded-md bg-[var(--cat-hover)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--cat-ink-2)]">
            Sample data
          </span>
        </div>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">{text}</p>
      </div>
      {toolbar}
    </div>
  )
}
