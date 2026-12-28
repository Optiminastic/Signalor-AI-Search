'use client'

import type { ReactNode } from 'react'

import { useReveal } from '@/hooks/useReveal'

interface DetailCardProps {
  title: string
  note: string
  /** At the right of the title. */
  aside?: ReactNode
  className?: string
  children: ReactNode
}

/** A card on a competitor's page: a title, one line on what it counts, its content. */
export function DetailCard({
  title,
  note,
  aside,
  className = '',
  children,
}: DetailCardProps): JSX.Element {
  const reveal = useReveal<HTMLElement>(title, true)
  return (
    <section
      {...reveal}
      className={`cat-card-edge flex min-w-0 flex-col rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5 ${className}`}
    >
      <header className="mb-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 className="text-[14px] font-semibold text-[var(--cat-ink)]">{title}</h2>
          <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">{note}</p>
        </div>
        {aside}
      </header>
      {children}
    </section>
  )
}
