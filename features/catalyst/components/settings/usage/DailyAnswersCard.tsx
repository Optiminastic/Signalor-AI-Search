'use client'

import { useMemo } from 'react'

import { SkeletonChart } from '@/features/catalyst/components/skeletons/SkeletonChart'
import { useUsageDetail } from '@/hooks/useAccountSettings'

import { countOf } from '../shared/settings-dates'
import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'

import { dailyAnswers } from './daily-answers'
import type { DailySeries } from './daily-chart'
import { DailyBars } from './DailyBars'

function Legend({ series }: { series: DailySeries[] }): JSX.Element {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--cat-ink-2)]">
      {series.map(s => (
        <li key={s.key} className="flex items-center gap-1.5">
          <span className="size-[9px] rounded-[3px]" style={{ background: s.color }} />
          {s.name}
        </li>
      ))}
    </ul>
  )
}

/** How many AI answers were collected on each day, split by brand. */
export function DailyAnswersCard(): JSX.Element {
  const { data, isError } = useUsageDetail()
  const chart = useMemo(() => (data ? dailyAnswers(data) : null), [data])
  const note =
    data && chart
      ? `${countOf(chart.total, 'answer')} in the last ${data.window_days} days`
      : undefined
  return (
    <SettingsCard
      title="AI answers collected each day"
      note={note}
      action={chart && chart.series.length > 0 ? <Legend series={chart.series} /> : undefined}
      flush
    >
      <SettingsState
        what="daily answers"
        skeleton={
          <div className="px-5 pb-4">
            <SkeletonChart height={176} />
          </div>
        }
        isError={isError}
        ready={chart !== null}
      >
        <div className="px-5 pb-4">
          {chart && chart.total > 0 ? (
            <DailyBars name="daily-answers" data={chart} unit="AI answers" />
          ) : (
            <p className="text-[13px] text-[var(--cat-ink-3)]">
              No answers in the last {data?.window_days} days. They appear after the next analysis.
            </p>
          )}
        </div>
      </SettingsState>
    </SettingsCard>
  )
}
