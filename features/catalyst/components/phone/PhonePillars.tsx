'use client'

import Link from 'next/link'

import { DataState } from '@/features/catalyst/components/DataState'
import { PhoneCard } from '@/features/catalyst/components/phone/PhoneCard'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { PhoneRing } from '@/features/catalyst/components/phone/PhoneRing'
import { PhoneVerdict } from '@/features/catalyst/components/phone/PhoneTag'
import { pillarHint, weakestFirst } from '@/features/catalyst/phone-score'
import { mainPillars, type MainPillar } from '@/features/catalyst/pillar-groups'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useGeoPillars } from '@/hooks/useGeoPillars'

function Row({ pillar, href }: { pillar: MainPillar; href: string }): JSX.Element {
  const hint = pillarHint(pillar.key)
  return (
    <li className="border-b border-[var(--cat-border)] last:border-0">
      <Link href={href} className="flex items-center gap-3 py-3">
        <PhoneRing score={pillar.score} />
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] leading-snug font-semibold">{pillar.label}</span>
          {hint && (
            <span className="mt-0.5 block text-[13.5px] leading-snug text-[var(--cat-ink-3)]">
              {hint}
            </span>
          )}
        </span>
        {pillar.score === null ? (
          <span className="shrink-0 text-[13px] text-[var(--cat-ink-3)]">Not checked</span>
        ) : (
          <PhoneVerdict score={pillar.score} />
        )}
      </Link>
    </li>
  )
}

interface PhonePillarsProps {
  slug: string | undefined
  /** The analysis isn't known yet, so keep the skeleton up. */
  pending?: boolean
}

/** The six GEO pillars with a plain line on what each is about, weakest first. Each opens its checks. */
export function PhonePillars({ slug, pending = false }: PhonePillarsProps): JSX.Element {
  const href = `${useBrandPath()('visibility')}?tab=website&view=crawlers`
  const { data, isLoading, isError } = useGeoPillars(slug)
  const measuring = data?.status === 'measuring'
  return (
    <PhoneCard
      title="GEO pillars"
      note="Weakest first"
      href={href}
      linkLabel="View all AI readiness checks"
    >
      <DataState
        isLoading={isLoading || pending}
        skeleton={<PhoneListSkeleton />}
        isError={isError}
        isEmpty={data?.status !== 'ready'}
        emptyTitle={measuring ? 'Measuring your site' : 'No scores yet'}
        emptyHint={
          measuring
            ? 'This takes a few minutes. Your scores appear here by themselves.'
            : 'Your scores appear after your next analysis.'
        }
      >
        <ul className="-my-2">
          {weakestFirst(mainPillars(data?.pillars ?? [])).map(p => (
            <Row key={p.key} pillar={p} href={`${href}&pillar=${p.key}`} />
          ))}
        </ul>
      </DataState>
    </PhoneCard>
  )
}
