import Link from 'next/link'
import type { ReactNode } from 'react'

import { ArrowUpRight } from '@/lib/icons'

interface DashboardCardFrameProps {
  title: string
  /** The dashboard page this card was read from; no link when null. */
  href: string | null
  /** e.g. "+5 more", shown beside the link. */
  note?: string
  children: ReactNode
}

/** The shell every dashboard card shares: a title row with a link to the page, then the content. */
export function DashboardCardFrame({
  title,
  href,
  note,
  children,
}: DashboardCardFrameProps): JSX.Element {
  return (
    <section className="overflow-hidden rounded-xl border border-[var(--cat-border)] bg-[var(--cat-card)]">
      <header className="flex items-center justify-between gap-3 border-b border-[var(--cat-border)] px-3.5 py-2">
        <h3 className="text-[12.5px] font-semibold text-[var(--cat-ink)]">{title}</h3>
        <div className="flex shrink-0 items-center gap-3 text-[12px] text-[var(--cat-ink-3)]">
          {note && <span>{note}</span>}
          {href && (
            <Link
              href={href}
              className="hover:text-primary-ink inline-flex items-center gap-0.5 font-medium text-[var(--cat-ink-2)]"
            >
              Open <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden />
            </Link>
          )}
        </div>
      </header>
      {children}
    </section>
  )
}
