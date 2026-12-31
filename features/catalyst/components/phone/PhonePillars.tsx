'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { PillarRings } from '@/features/catalyst/components/overview/PillarRings'
import { PillarsSkeleton } from '@/features/catalyst/components/overview/skeletons/PillarsSkeleton'
import { PhoneCard } from '@/features/catalyst/components/phone/PhoneCard'
import { mainPillars } from '@/features/catalyst/pillar-groups'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useGeoPillars } from '@/hooks/useGeoPillars'

interface PhonePillarsProps {
  slug: string | undefined
  /** The analysis isn't known yet, so keep the skeleton up. */
  pending?: boolean
}

/** The six GEO pillars as rings. Each name opens that pillar's checks. */
export function PhonePillars({ slug, pending = false }: PhonePillarsProps): JSX.Element {
  const href = `${useBrandPath()('visibility')}?tab=website&view=crawlers`
  const { data, isLoading, isError } = useGeoPillars(slug)
  const measuring = data?.status === 'measuring'
  return (
    <PhoneCard title="GEO pillars" href={href} linkLabel="View all GEO pillars">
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
          <PillarRings
            pillars={mainPillars(data.pillars)}
            hrefFor={key => `${href}&pillar=${key}`}
          />
        )}
      </DataState>
    </PhoneCard>
  )
}
