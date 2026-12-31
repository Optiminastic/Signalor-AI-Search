'use client'

import { BrandLogo } from '@/components/onboarding/brand-logo'
import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { DataState } from '@/features/catalyst/components/DataState'
import { LeaderboardSkeleton } from '@/features/catalyst/components/overview/skeletons/LeaderboardSkeleton'
import { PhoneCard } from '@/features/catalyst/components/phone/PhoneCard'
import { PhoneUnlock } from '@/features/catalyst/components/phone/PhoneUnlock'
import { rankLeaders } from '@/features/catalyst/leaderboard-rank'
import type { LeaderEntry } from '@/features/catalyst/overview-metrics'
import { openRows } from '@/features/catalyst/phone-lists'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'

const SHOWN = 6
const TICKS = 12

function LeaderRow({ entry }: { entry: LeaderEntry }): JSX.Element {
  return (
    <li className="flex items-center gap-2.5 border-b border-[var(--cat-border)] py-2.5 text-[15px] last:border-0 last:pb-0">
      <BrandLogo site={entry.domain} name={entry.name} />
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <span className={entry.isBrand ? 'truncate font-semibold' : 'truncate'}>{entry.name}</span>
        {entry.isBrand && (
          <span className="text-primary-ink bg-primary/10 shrink-0 rounded-md px-1.5 py-0.5 text-[12px] font-semibold">
            You
          </span>
        )}
      </span>
      {/* Filled to the real percentage, like the AI visibility card above. */}
      <span aria-hidden className="shrink-0 max-[340px]:hidden">
        <TickBar value={entry.value} ticks={TICKS} showValue={false} color={entry.color} />
      </span>
      <span className="w-[46px] shrink-0 text-right font-semibold tabular-nums">
        {entry.value}%
      </span>
    </li>
  )
}

/** You and your competitors, most visible first. Read only. */
export function PhoneLeaderboard({ trend }: { trend: CompetitorTrend }): JSX.Element {
  const brandPath = useBrandPath()
  const { shown, hidden } = openRows(trend.leaders, l => l.name)
  return (
    <PhoneCard
      title="Competitors"
      href={brandPath('visibility?tab=competitors')}
      linkLabel="View all competitors"
    >
      <DataState
        isLoading={trend.isLoading}
        skeleton={<LeaderboardSkeleton />}
        isError={trend.isError}
        isEmpty={trend.leaders.length === 0}
        emptyTitle="No ranking yet"
        emptyHint="Your ranking appears after your first analysis."
      >
        <ol className="-mt-1.5">
          {rankLeaders(shown)
            .slice(0, SHOWN)
            .map(({ entry }) => (
              <LeaderRow key={entry.key} entry={entry} />
            ))}
        </ol>
        {hidden > 0 && (
          <div className="flex justify-center pt-4">
            <PhoneUnlock label={`${hidden} more`} />
          </div>
        )}
      </DataState>
    </PhoneCard>
  )
}
