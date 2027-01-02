'use client'

import { useState } from 'react'

import { focusRows } from '@/features/catalyst/components/cited-urls/cited-urls'
import { CitedPageSheet } from '@/features/catalyst/components/cited-urls/CitedPageSheet'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { CitedUrl, CitedUrls } from '@/lib/api/cited-urls'

function PageItem({
  row,
  onOpen,
}: {
  row: CitedUrl
  onOpen: (row: CitedUrl) => void
}): JSX.Element {
  return (
    <li className="flex items-center gap-3 py-2">
      <SiteFavicon domain={row.domain} size={18} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-[var(--cat-ink)]">
          {row.title || row.url}
        </span>
        <span className="block truncate text-[12px] text-[var(--cat-ink-3)]">{row.domain}</span>
      </span>
      <button
        type="button"
        onClick={() => onOpen(row)}
        aria-label={`Why AI cited ${row.title || row.domain}`}
        className="shrink-0 text-[12.5px] font-medium text-[var(--cat-ink)] underline-offset-2 hover:underline"
      >
        Why cited
      </button>
    </li>
  )
}

/** The outside pages behind the brand's top buying prompts, each opening the inspector. */
export function StartHere({ data }: { data: CitedUrls }): JSX.Element | null {
  const [open, setOpen] = useState<CitedUrl | null>(null)
  const rows = focusRows(data)
  if (rows.length === 0) return null
  return (
    <section
      aria-labelledby="start-here-heading"
      className="rounded-xl border border-[var(--cat-card-border)] p-4"
    >
      <h3 id="start-here-heading" className="text-[13.5px] font-semibold text-[var(--cat-ink)]">
        Start here: pages behind your buying prompts
      </h3>
      <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
        The outside pages AI used most when people ask what to buy. See why, and what yours lacks.
      </p>
      <ul className="mt-2 divide-y divide-[var(--cat-border-soft)]">
        {rows.map(row => (
          <PageItem key={row.url} row={row} onOpen={setOpen} />
        ))}
      </ul>
      {open && <CitedPageSheet row={open} onClose={() => setOpen(null)} />}
    </section>
  )
}
