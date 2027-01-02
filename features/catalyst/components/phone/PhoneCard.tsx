import Link from 'next/link'
import { useId, type ReactNode } from 'react'

import { ChevronRight } from '@/lib/icons'

interface PhoneCardProps {
  title: string
  /** A short line under the title. */
  note?: string
  href: string
  /** Where the link goes, for screen readers: "View all" alone says nothing. */
  linkLabel: string
  children: ReactNode
}

/** One section of the phone dashboard, with the link to its page. */
export function PhoneCard({ title, note, href, linkLabel, children }: PhoneCardProps): JSX.Element {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className="mx-3.5 mb-3 rounded-[22px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-[18px] py-5"
    >
      <div className="mb-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="text-[18px] leading-tight font-semibold tracking-tight">
            {title}
          </h2>
          {note && <p className="mt-1 text-[13px] text-[var(--cat-ink-3)]">{note}</p>}
        </div>
        <Link
          href={href}
          aria-label={linkLabel}
          className="text-primary-ink -my-2.5 -mr-1 inline-flex h-11 shrink-0 items-center gap-0.5 px-1 text-[14.5px] font-semibold"
        >
          View all
          <ChevronRight size={15} strokeWidth={2.4} aria-hidden />
        </Link>
      </div>
      {children}
    </section>
  )
}
