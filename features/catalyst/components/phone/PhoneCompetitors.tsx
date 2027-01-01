'use client'

import { BrandLogo } from '@/components/onboarding/brand-logo'
import { DataState } from '@/features/catalyst/components/DataState'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { PhonePanel } from '@/features/catalyst/components/phone/PhonePanel'
import { PhonePodium } from '@/features/catalyst/components/phone/PhonePodium'
import { PhoneRows } from '@/features/catalyst/components/phone/PhoneRows'
import { PhoneSubPage } from '@/features/catalyst/components/phone/PhoneSubPage'
import { rankLeaders } from '@/features/catalyst/leaderboard-rank'
import type { LeaderEntry } from '@/features/catalyst/overview-metrics'
import { DEFAULT_RANGE_DAYS } from '@/features/catalyst/overview-range'
import { openRows } from '@/features/catalyst/phone-lists'
import { useOverviewData } from '@/hooks/useOverviewData'
import { Monitor } from '@/lib/icons'

const ON_PODIUM = 3

function Row({ entry }: { entry: LeaderEntry }): JSX.Element {
  return (
    <div className="flex items-center gap-3 text-[16px]">
      <BrandLogo site={entry.domain} name={entry.name} />
      <p className="min-w-0 flex-1 truncate font-medium">
        {entry.name}
        {entry.isBrand && <span className="text-primary-ink ml-2 text-[13px]">You</span>}
      </p>
      <p className="shrink-0 font-semibold tabular-nums">{entry.value}%</p>
    </div>
  )
}

/** You and your competitors by how often AI names each: top three on a podium, then the rest. */
export function PhoneCompetitors(): JSX.Element {
  const { trend, layoutReady } = useOverviewData(DEFAULT_RANGE_DAYS)
  const { shown, hidden } = openRows(trend.leaders, l => l.name)
  const leaders = rankLeaders(shown).map(l => l.entry)
  const rest = leaders.slice(ON_PODIUM)
  const isLoading = trend.isLoading || !layoutReady
  const more = rest.length > 0 || hidden > 0
  const card = isLoading || trend.isError || leaders.length === 0
  const state = (
    <DataState
      isLoading={isLoading}
      skeleton={<PhoneListSkeleton />}
      isError={trend.isError}
      isEmpty={leaders.length === 0}
      emptyTitle="No ranking yet"
      emptyHint="Your ranking appears after your first analysis."
    >
      {more && (
        <PhoneRows rows={rest} hidden={hidden} label="Competitors">
          {entry => <Row entry={entry} />}
        </PhoneRows>
      )}
    </DataState>
  )
  return (
    <PhoneSubPage title="Competitors" tab="competitors" note="How often AI names each brand">
      {!card && <PhonePodium leaders={leaders} />}
      {(card || more) && <PhonePanel>{state}</PhonePanel>}
      <p className="flex items-center gap-2.5 px-5 pt-5 text-[14.5px] text-[var(--cat-ink-2)]">
        <Monitor size={18} strokeWidth={1.8} className="shrink-0" aria-hidden />
        Add or remove competitors on desktop
      </p>
    </PhoneSubPage>
  )
}
