import type { ReactNode } from 'react'

interface ChartCardProps {
  title: string
  /** A few words under the title: the period, or what the chart counts. */
  note?: string
  /** Shown on the right of the title, e.g. a headline figure. */
  aside?: ReactNode
  children: ReactNode
}

/** The bordered card every Workspace chart sits in: a quiet title, a note, then the chart. */
export function ChartCard({ title, note, aside, children }: ChartCardProps): JSX.Element {
  return (
    <section className="min-w-0 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] p-4">
      <div className="flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-[13px] font-medium text-[var(--cat-ink-2)]">{title}</h3>
          {note && <p className="mt-0.5 text-[11.5px] text-[var(--cat-ink-3)]">{note}</p>}
        </div>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}
