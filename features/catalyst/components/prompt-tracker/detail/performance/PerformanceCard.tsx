'use client'

import { useId, type ReactNode } from 'react'

import { useReveal } from '@/hooks/useReveal'
import { Info } from '@/lib/icons'

export interface InfoEntry {
  term: string
  text: string
}

interface PerformanceCardProps {
  title: string
  note: string
  /** What the i button explains. */
  info: InfoEntry[]
  /** Nearly empty: keep its own height instead of matching the card beside it. */
  short?: boolean
  children: ReactNode
}

/** The i button beside a card's title. Its bubble hangs from the header, so it never leaves the card. */
function InfoButton({ title, info }: Pick<PerformanceCardProps, 'title' | 'info'>): JSX.Element {
  const id = useId()
  return (
    <span className="group inline-flex">
      <button
        type="button"
        aria-describedby={id}
        aria-label={`About "${title}"`}
        className="inline-flex rounded-full text-[var(--cat-ink-3)] transition-colors hover:text-[var(--cat-ink)] focus-visible:text-[var(--cat-ink)] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Info size={14} strokeWidth={2} />
      </button>
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none invisible absolute top-7 left-0 z-20 w-full max-w-[340px] space-y-2 rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-3.5 py-3 text-[12px] leading-relaxed text-[var(--cat-ink-2)] opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        {info.map(({ term, text }) => (
          <span key={term} className="block">
            <b className="block font-semibold text-[var(--cat-ink)]">{term}</b>
            {text}
          </span>
        ))}
      </span>
    </span>
  )
}

/** A card on the Performance tab: a plain title, what it counts, and an i button. */
export function PerformanceCard({
  title,
  note,
  info,
  short = false,
  children,
}: PerformanceCardProps): JSX.Element {
  const reveal = useReveal<HTMLElement>(title, true)
  return (
    <section
      {...reveal}
      className={`cat-card-edge flex min-w-0 flex-col rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5 ${short ? 'self-start' : ''}`}
    >
      <header className="relative mb-3">
        <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[var(--cat-ink)]">
          {title}
          <InfoButton title={title} info={info} />
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)] tabular-nums">{note}</p>
      </header>
      {children}
    </section>
  )
}
