'use client'

import { useState } from 'react'

import { dayOf, plural, siteRows, typeRows } from '@/features/catalyst/competitor-analysis'
import { SourcePagesCard } from '@/features/catalyst/components/competitors/detail/SourcePagesCard'
import { SourceSitesCard } from '@/features/catalyst/components/competitors/detail/SourceSitesCard'
import { StatStrip } from '@/features/catalyst/components/competitors/detail/StatStrip'
import { VersusValue } from '@/features/catalyst/components/competitors/detail/VersusValue'
import { DataState } from '@/features/catalyst/components/DataState'
import { SourcesSkeleton } from '@/features/catalyst/components/skeletons/SourcesSkeleton'
import { DOMAIN_CATEGORIES, isDomainCategory } from '@/features/catalyst/domain-categories'
import { useCompetitorSources } from '@/hooks/useCompetitorAnalysis'
import type { CompetitorCompare, SourcePage } from '@/lib/api/competitor-analysis'

interface SourcesTabProps {
  slug: string
  rival: CompetitorCompare['rival']
}

function typeLabel(type: string | null): string {
  return type && isDomainCategory(type) ? DOMAIN_CATEGORIES[type].label : 'Other sites'
}

function Sites({ pages, name }: { pages: SourcePage[]; name: string }): JSX.Element {
  const rows = siteRows(pages)
  const [picked, setPicked] = useState<string | null>(null)
  const selected = rows.find(r => r.site === picked) ?? rows[0]
  const types = typeRows(pages)
  return (
    <>
      {types.length > 0 && (
        <StatStrip
          items={types.map(t => ({
            key: t.type ?? 'other',
            content: (
              <>
                <p className="mb-2 text-[12.5px] text-[var(--cat-ink-2)]">{typeLabel(t.type)}</p>
                <VersusValue you={String(t.you)} rival={String(t.rival)} name={name} />
              </>
            ),
          }))}
        />
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 @4xl:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
        <SourceSitesCard
          rows={rows}
          name={name}
          selected={selected?.site ?? ''}
          onSelect={setPicked}
        />
        {selected && <SourcePagesCard key={selected.site} row={selected} name={name} />}
      </div>
    </>
  )
}

/** The other websites AI reads that name you or the competitor, and what they say. */
export function SourcesTab({ slug, rival }: SourcesTabProps): JSX.Element {
  const { data, isLoading, isError } = useCompetitorSources(slug, rival.id)
  const { name } = rival
  return (
    <>
      <DataState
        isLoading={isLoading}
        skeleton={<SourcesSkeleton />}
        isError={isError}
        isEmpty={!data?.ready || data.pages.length === 0}
        emptyTitle={data?.ready ? 'No outside page names either of you' : 'Not read yet'}
        emptyHint={
          data?.ready
            ? `We opened ${plural(data.opened, 'page')} AI cites for your prompts. None names you or ${name}.`
            : 'The pages AI cites are opened and read with your next analysis.'
        }
      >
        {data && (
          <>
            <p className="text-[12.5px] text-[var(--cat-ink-3)] tabular-nums">
              Pages on other websites that name each of you, from the {data.opened} most used pages
              AI cites for your prompts. Read on {dayOf(data.read_at)}.
            </p>
            <Sites pages={data.pages} name={name} />
          </>
        )}
      </DataState>
    </>
  )
}
