'use client'

import { useState } from 'react'

import { BrandMentionsList } from '@/features/catalyst/components/crawlers/BrandMentionsList'
import { CitedGapsList } from '@/features/catalyst/components/crawlers/CitedGapsList'
import { TAB_FOCUS } from '@/features/catalyst/components/tab-focus'
import type { GeoPillars } from '@/lib/api/geo-pillars'

type Table = 'mention' | 'gaps'

interface HeadingProps {
  label: string
  count: number | undefined
  on: boolean
  onSelect: () => void
}

/** A table's heading, which opens it. */
function Heading({ label, count, on, onSelect }: HeadingProps): JSX.Element {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onSelect}
      className={`-mb-px flex min-w-0 items-center gap-2 border-b-2 px-1 pt-1 pb-2.5 text-left text-[13.5px] font-semibold transition-colors ${TAB_FOCUS} ${
        on
          ? 'border-[#e04a3d] text-[var(--cat-ink)]'
          : 'border-transparent text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'
      }`}
    >
      {label}
      {count !== undefined && (
        <span className="shrink-0 rounded-full bg-[var(--cat-hover)] px-1.5 text-[11px] leading-[18px] text-[var(--cat-ink-2)] tabular-nums">
          {count}
        </span>
      )}
    </button>
  )
}

interface BrandPagesTabsProps {
  data: GeoPillars
  slug: string
}

/** Pages that mention the brand and pages AI uses that don't, one table at a time. */
export function BrandPagesTabs({ data, slug }: BrandPagesTabsProps): JSX.Element {
  const [table, setTable] = useState<Table>('mention')
  return (
    <div>
      <div
        role="tablist"
        aria-label="Pages about your brand"
        className="mb-3 flex gap-4 border-b border-[var(--cat-border)] @xl:gap-7"
      >
        <Heading
          label="Pages that mention your brand"
          count={data.mentions?.pages.length}
          on={table === 'mention'}
          onSelect={() => setTable('mention')}
        />
        <Heading
          label="Pages AI uses that don’t mention you"
          count={data.cited?.pages.length}
          on={table === 'gaps'}
          onSelect={() => setTable('gaps')}
        />
      </div>
      {table === 'mention' ? (
        <BrandMentionsList mentions={data.mentions} />
      ) : (
        <CitedGapsList slug={slug} cited={data.cited} />
      )}
    </div>
  )
}
