'use client'

import { useSearchParams } from 'next/navigation'

import { readinessColor } from '@/features/catalyst/ai-readiness'
import { Card } from '@/features/catalyst/components/Card'
import { AiBotsList } from '@/features/catalyst/components/crawlers/AiBotsList'
import { BrandPagesTabs } from '@/features/catalyst/components/crawlers/BrandPagesTabs'
import { PillarRow } from '@/features/catalyst/components/crawlers/PillarRow'
import { Draw } from '@/features/catalyst/components/Draw'
import { GeoPillarsSkeleton } from '@/features/catalyst/components/skeletons/GeoPillarsSkeleton'
import { scoreNote } from '@/features/catalyst/geo-pillars'
import { mainPillars } from '@/features/catalyst/pillar-groups'
import { useGeoPillars } from '@/hooks/useGeoPillars'
import { useMarkBotChecked } from '@/hooks/useMarkBotChecked'
import type { GeoPillars } from '@/lib/api/geo-pillars'

const SECTION_TITLE =
  'mb-2 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase'
const NOTE = 'text-[12.5px] text-[var(--cat-ink-3)]'

function Total({ data }: { data: GeoPillars }): JSX.Element {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="inline-flex items-baseline gap-2">
        <span
          className="text-[34px] leading-none font-semibold tabular-nums"
          style={{ color: data.value === null ? undefined : readinessColor(data.value) }}
        >
          {data.value === null ? '-' : Math.round(data.value)}
        </span>
        <span className="text-[13px] text-[var(--cat-ink-3)]">/ 100</span>
      </span>
      <span className="text-[12px] text-[var(--cat-ink-3)]">{scoreNote(data)}</span>
    </div>
  )
}

function llmsLine(found: boolean | null): string {
  if (found === null) return 'Not checked yet.'
  return found
    ? 'Found on your site. It does not affect your score.'
    : 'Not found. It does not affect your score.'
}

interface BodyProps {
  data: GeoPillars
  slug: string
}

function Body({ data, slug }: BodyProps): JSX.Element {
  const linked = useSearchParams().get('pillar')
  return (
    <Draw name="geo-pillars" className="@container">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 pb-4 @3xl:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-3">
          <Total data={data} />
          <ul className="@container flex flex-col divide-y divide-[var(--cat-border)]">
            {mainPillars(data.pillars).map(p => (
              <PillarRow key={p.key} pillar={p} linked={p.key === linked} />
            ))}
          </ul>
        </section>
        <section className="flex min-w-0 flex-col gap-4">
          <div>
            <h4 className={SECTION_TITLE}>AI bots</h4>
            <AiBotsList bots={data.bots} />
          </div>
          <div>
            <h4 className={SECTION_TITLE}>llms.txt</h4>
            <p className="text-[12.5px] text-[var(--cat-ink-2)]">{llmsLine(data.llms_txt)}</p>
          </div>
        </section>
      </div>
      <BrandPagesTabs data={data} slug={slug} />
    </Draw>
  )
}

/** The six GEO pillars with their total, the AI bot checks and the brand's mentions elsewhere. */
export function GeoPillarsCard({ slug }: { slug: string | undefined }): JSX.Element | null {
  const { data, isLoading, isError } = useGeoPillars(slug)
  useMarkBotChecked(slug, Boolean(data?.bots.length))
  if (!slug) return null
  return (
    <Card className="gap-3 !p-5">
      <h3 className="text-[18px] leading-6 font-bold tracking-tight text-[var(--cat-ink)]">
        GEO pillars
      </h3>
      {isLoading && <GeoPillarsSkeleton />}
      {isError && <p className={NOTE}>We couldn’t load your GEO pillars. Try again later.</p>}
      {data && <Body data={data} slug={slug} />}
    </Card>
  )
}
