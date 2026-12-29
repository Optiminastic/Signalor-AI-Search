'use client'

import Link from 'next/link'

import { readinessColor } from '@/features/catalyst/ai-readiness'
import { botEngines, enginesLine } from '@/features/catalyst/bot-engines'
import { DataState } from '@/features/catalyst/components/DataState'
import { BotChips } from '@/features/catalyst/components/overview/BotChips'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { PillarRings } from '@/features/catalyst/components/overview/PillarRings'
import { PillarsSkeleton } from '@/features/catalyst/components/overview/skeletons/PillarsSkeleton'
import { llmsNote, scoreNote } from '@/features/catalyst/geo-pillars'
import { mainPillars } from '@/features/catalyst/pillar-groups'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useGeoPillars } from '@/hooks/useGeoPillars'
import { useReveal } from '@/hooks/useReveal'
import type { GeoPillars } from '@/lib/api/geo-pillars'

const HELP =
  'Six areas that decide how well AI engines can find, understand and trust your brand. The scoring was updated in December 2026, so it can differ from older scores.'

function Heading({ href }: { href: string }): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2
          id="overview-pillars-heading"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          GEO pillars
          <InfoTip text={HELP} />
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          How your brand scores on each pillar, 0 to 100, in your latest analysis
        </p>
      </div>
      <Link
        href={href}
        className="shrink-0 text-[12px] font-medium text-[var(--cat-ink)] hover:underline"
      >
        View all
      </Link>
    </div>
  )
}

/** The total under the rings, the main AI engines, how many get in and whether llms.txt is there. */
function ReadinessLine({ data, href }: { data: GeoPillars; href: string }): JSX.Element {
  const engines = botEngines(data.bots)
  const notes = [enginesLine(engines), llmsNote(data.llms_txt)].filter(Boolean).join(' · ')
  return (
    <div className="flex flex-col gap-2.5 text-[12.5px] text-[var(--cat-ink-3)]">
      <h3 className="flex items-baseline gap-2 text-[13.5px] font-semibold text-[var(--cat-ink)]">
        AI readiness
        {data.value !== null && (
          <span className="inline-flex items-baseline gap-1">
            <span
              className="text-[18px] leading-none tabular-nums"
              style={{ color: readinessColor(Math.round(data.value)) }}
            >
              {Math.round(data.value)}
            </span>
            <span className="text-[11.5px] font-normal text-[var(--cat-ink-3)]">/ 100</span>
          </span>
        )}
      </h3>
      <BotChips engines={engines} href={href} />
      {notes && <p>{notes}</p>}
      {data.measured_points < 100 && <p>{scoreNote(data)}</p>}
    </div>
  )
}

interface GeoPillarsSummaryCardProps {
  slug: string | undefined
  /** The analysis isn't known yet, so keep the skeleton up. */
  pending?: boolean
}

/** The six GEO pillars on the Overview: a ring each and the total. The checks are on AI readiness. */
export function GeoPillarsSummaryCard({
  slug,
  pending = false,
}: GeoPillarsSummaryCardProps): JSX.Element {
  const href = `${useBrandPath()('visibility')}?tab=website&view=crawlers`
  const { data, isLoading, isError } = useGeoPillars(slug)
  const reveal = useReveal<HTMLElement>('pillars', data?.status === 'ready')
  const measuring = data?.status === 'measuring'
  return (
    <section
      {...reveal}
      aria-labelledby="overview-pillars-heading"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Heading href={href} />
      <DataState
        isLoading={isLoading || pending}
        skeleton={<PillarsSkeleton />}
        isError={isError}
        isEmpty={data?.status !== 'ready'}
        emptyTitle={measuring ? 'Measuring your site' : 'No pillar scores yet'}
        emptyHint={
          measuring
            ? 'This takes a few minutes. Your scores appear here by themselves.'
            : 'Your scores appear after your next analysis.'
        }
      >
        {data && (
          <>
            <PillarRings
              pillars={mainPillars(data.pillars)}
              hrefFor={key => `${href}&pillar=${key}`}
            />
            <ReadinessLine data={data} href={href} />
          </>
        )}
      </DataState>
    </section>
  )
}
