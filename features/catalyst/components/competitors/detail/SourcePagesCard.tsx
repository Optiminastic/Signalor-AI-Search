'use client'

import { useState } from 'react'

import { plural, shortUrl, type SiteRow } from '@/features/catalyst/competitor-analysis'
import { BrandDot } from '@/features/catalyst/components/competitors/detail/BrandDot'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'
import type { SourcePage } from '@/lib/api/competitor-analysis'

const FIRST_PAGES = 3

interface QuoteProps {
  side: 'you' | 'rival'
  name: string
  text: string
}

function Quote({ side, name, text }: QuoteProps): JSX.Element {
  return (
    <p className="mt-2 leading-relaxed text-[var(--cat-ink-2)]">
      <span className="mr-1.5 inline-flex items-center gap-1.5 font-medium text-[var(--cat-ink)]">
        <BrandDot side={side} />
        {name}
      </span>
      {text ? `“…${text}…”` : 'Links to the website without naming the brand.'}
    </p>
  )
}

function PageItem({ page, name }: { page: SourcePage; name: string }): JSX.Element {
  return (
    <li className="rounded-xl border border-[var(--cat-card-border)] p-4">
      <p className="line-clamp-2 font-semibold break-words text-[var(--cat-ink)]">
        {page.title || shortUrl(page.url)}
      </p>
      {page.rival && <Quote side="rival" name={name} text={page.rival_quote} />}
      {page.you && <Quote side="you" name="You" text={page.your_quote} />}
      <p className="mt-2.5 flex items-center justify-between gap-3 text-[var(--cat-ink-3)]">
        Used in {plural(page.answers, 'response')}
        <a href={page.url} target="_blank" rel="noopener noreferrer nofollow" className={LINK}>
          Open page
        </a>
      </p>
    </li>
  )
}

/** The selected site's pages, quoted. */
export function SourcePagesCard({ row, name }: { row: SiteRow; name: string }): JSX.Element {
  const [all, setAll] = useState(false)
  const more = row.pages.length - FIRST_PAGES
  return (
    <DetailCard title={`What ${row.site} says`} note="The pages behind the selected site">
      <ul className="space-y-2.5 text-[12.5px]">
        {(all ? row.pages : row.pages.slice(0, FIRST_PAGES)).map(page => (
          <PageItem key={page.url} page={page} name={name} />
        ))}
      </ul>
      {more > 0 && (
        <button type="button" className={`mt-3 self-start ${LINK}`} onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show ${plural(more, 'more page', 'more pages')}`}
        </button>
      )}
    </DetailCard>
  )
}
