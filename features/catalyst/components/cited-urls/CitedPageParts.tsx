import Link from 'next/link'

import {
  authorityText,
  CHUNK_LABELS,
  enhancerQuery,
  relevancyText,
  retrievalText,
  signalRows,
  siteText,
} from '@/features/catalyst/components/cited-urls/cited-page-words'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { CitedPage } from '@/lib/api/cited-urls'
import { Check, X } from '@/lib/icons'

const SECTION_TITLE =
  'mb-2 text-[11.5px] font-semibold tracking-wide text-[var(--cat-ink-3)] uppercase'

const TEXT_LINK = 'text-[13px] font-medium text-[var(--cat-ink)] underline underline-offset-2'

export function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}): JSX.Element {
  return (
    <section className="border-b border-[var(--cat-border)] px-5 py-4 last:border-b-0">
      <h3 className={SECTION_TITLE}>{title}</h3>
      {children}
    </section>
  )
}

function Chip({ children }: { children: string }): JSX.Element {
  return (
    <span className="rounded-full bg-[var(--cat-hover)] px-2.5 py-1 text-[12px] font-medium text-[var(--cat-ink)]">
      {children}
    </span>
  )
}

/** The page's format, kind of site, authority and whether AI retrieval bots can reach it. */
export function WhyCited({ page }: { page: CitedPage }): JSX.Element {
  const chips = [
    page.signals?.format_label,
    page.domain_type,
    siteText(page.site),
    relevancyText(page.relevancy),
    authorityText(page.authority),
    retrievalText(page.retrieval),
  ].filter((chip): chip is string => Boolean(chip))
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map(chip => (
        <Chip key={chip}>{chip}</Chip>
      ))}
    </div>
  )
}

/** The part of the page AI's answers share the most wording with. */
export function InfluentialSection({ page }: { page: CitedPage }): JSX.Element {
  const section = page.influential_section
  if (!section) {
    return (
      <p className="text-[13px] text-[var(--cat-ink-2)]">
        No section stands out: the responses do not share much wording with this page.
      </p>
    )
  }
  return (
    <div>
      {CHUNK_LABELS[section.kind] && (
        <p className="text-[12px] text-[var(--cat-ink-3)]">{CHUNK_LABELS[section.kind]}</p>
      )}
      <p className="text-[13.5px] font-semibold text-[var(--cat-ink)]">{section.heading}</p>
      <blockquote className="mt-1 border-l-2 border-[var(--cat-border)] pl-3 text-[13px] text-[var(--cat-ink-2)]">
        {section.snippet}
      </blockquote>
    </div>
  )
}

/** What the page offers an AI engine, one line per signal with a tick or a cross. */
export function SignalList({ page }: { page: CitedPage }): JSX.Element | null {
  if (!page.signals) return null
  return (
    <ul className="flex flex-col divide-y divide-[var(--cat-border-soft)]">
      {signalRows(page.signals).map(row => (
        <li key={row.label} className="flex items-center gap-2.5 py-2 text-[13px]">
          {row.good ? (
            <Check size={14} className="shrink-0 text-[#16a34a]" aria-label="Good" />
          ) : (
            <X size={14} className="shrink-0 text-[var(--cat-ink-3)]" aria-label="Missing" />
          )}
          <span className="flex-1 text-[var(--cat-ink)]">{row.label}</span>
          <span className="text-right text-[var(--cat-ink-2)]">{row.value}</span>
        </li>
      ))}
    </ul>
  )
}

/** Where this page offers AI something yours does not, each with what to do about it. */
export function YouVersus({ page }: { page: CitedPage }): JSX.Element {
  const brandPath = useBrandPath()
  if (!page.you) {
    return (
      <p className="text-[13px] text-[var(--cat-ink-2)]">We could not read your page to compare.</p>
    )
  }
  if (page.gaps.length === 0) {
    return (
      <p className="text-[13px] text-[var(--cat-ink-2)]">
        Your page offers AI everything this one does on these signals.
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-3">
      {page.gaps.map(gap => (
        <div key={gap.signal} className="rounded-lg border border-[var(--cat-border)] p-3">
          <p className="text-[13px] font-semibold text-[var(--cat-ink)]">{gap.signal}</p>
          <p className="mt-0.5 text-[12px] text-[var(--cat-ink-3)]">
            This page: {gap.theirs} · Yours: {gap.yours}
          </p>
          <p className="mt-1 text-[13px] text-[var(--cat-ink-2)]">{gap.advice}</p>
        </div>
      ))}
      <div className="flex flex-wrap gap-4">
        <Link href={`${brandPath('content')}${enhancerQuery(page.own_url)}`} className={TEXT_LINK}>
          Fix these on your page
        </Link>
        <Link href={brandPath('tasks')} className={TEXT_LINK}>
          See your actions
        </Link>
      </div>
    </div>
  )
}
