'use client'

import { useState } from 'react'

import { BrandLogo } from '@/components/onboarding/brand-logo'
import { filterRows, type KindFilter } from '@/features/catalyst/components/cited-urls/cited-urls'
import { DataState } from '@/features/catalyst/components/DataState'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { PhonePanel } from '@/features/catalyst/components/phone/PhonePanel'
import { PhoneRows } from '@/features/catalyst/components/phone/PhoneRows'
import { PhoneSubPage } from '@/features/catalyst/components/phone/PhoneSubPage'
import { DEFAULT_RANGE_DAYS } from '@/features/catalyst/overview-range'
import { citedNote, openRows, readableLink } from '@/features/catalyst/phone-lists'
import { useCitedUrls } from '@/hooks/useCitedUrls'
import type { CitedUrl } from '@/lib/api/cited-urls'
import { cn } from '@/lib/utils'

const KINDS: { value: KindFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'owned', label: 'Your site' },
  { value: 'competitor', label: 'Competitors' },
  { value: 'third_party', label: 'Other' },
]

interface KindsProps {
  value: KindFilter
  onChange: (kind: KindFilter) => void
}

function Kinds({ value, onChange }: KindsProps): JSX.Element {
  return (
    <div
      role="group"
      aria-label="Whose pages"
      className="flex gap-2 overflow-x-auto px-3.5 pb-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {KINDS.map(kind => (
        <button
          key={kind.value}
          type="button"
          aria-pressed={kind.value === value}
          onClick={() => onChange(kind.value)}
          className={cn(
            'h-11 shrink-0 rounded-full border px-4 text-[15px] font-medium',
            kind.value === value
              ? 'border-[#c13b2f] bg-[#c13b2f] text-white'
              : 'border-[var(--cat-card-border)] bg-[var(--cat-card)]',
          )}
        >
          {kind.label}
        </button>
      ))}
    </div>
  )
}

/** The page with its full address, which opens it. */
function Row({ row }: { row: CitedUrl }): JSX.Element {
  const link = readableLink(row.url)
  const web = /^https?:\/\//i.test(row.url)
  return (
    <div className="flex items-start gap-3">
      <BrandLogo site={row.domain} name={row.domain} />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[15.5px] leading-snug font-medium break-words">
          {row.title || row.domain}
        </p>
        {web ? (
          <a
            href={row.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-ink mt-1 line-clamp-2 py-0.5 text-[13.5px] leading-snug [overflow-wrap:anywhere] underline underline-offset-2"
          >
            {link}
          </a>
        ) : (
          <p className="mt-1 text-[13.5px] text-[var(--cat-ink-3)]">{link}</p>
        )}
      </div>
      <p className="shrink-0 text-right text-[16px] font-semibold tabular-nums">
        {row.citations}
        <span className="sr-only"> times cited</span>
      </p>
    </div>
  )
}

/** The pages AI links to in its answers: which page, its address and how often. */
export function PhoneCited(): JSX.Element {
  const { data, isLoading, isError } = useCitedUrls(DEFAULT_RANGE_DAYS)
  const [kind, setKind] = useState<KindFilter>('all')
  // Pages cited only in the period before are listed on the desktop as "Lost".
  const { shown, hidden } = openRows(data?.urls ?? [], row => row.url)
  const cited = shown.filter(row => row.citations > 0)
  const rows = filterRows(cited, kind, 'all')
  return (
    <PhoneSubPage title="Cited pages" note={citedNote(data?.summary) || undefined}>
      <Kinds value={kind} onChange={setKind} />
      <PhonePanel>
        <DataState
          isLoading={isLoading || (!data && !isError)}
          skeleton={<PhoneListSkeleton />}
          isError={isError}
          isEmpty={rows.length === 0 && hidden === 0}
          emptyTitle={kind === 'all' ? 'No cited pages yet' : 'No pages of this kind'}
          emptyHint={
            kind === 'all'
              ? 'They appear once AI answers link to their sources.'
              : 'AI did not link to any in the last 30 days.'
          }
        >
          <p className="flex justify-between border-b border-[var(--cat-border)] py-3 text-[13px] text-[var(--cat-ink-3)]">
            <span>Page and link</span>
            <span>Times cited</span>
          </p>
          <PhoneRows key={kind} rows={rows} hidden={hidden} label="Cited pages">
            {row => <Row row={row} />}
          </PhoneRows>
        </DataState>
      </PhonePanel>
    </PhoneSubPage>
  )
}
