'use client'

import { useMemo, useState } from 'react'

import { SkeletonChart } from '@/features/catalyst/components/skeletons/SkeletonChart'
import { useAiUsage } from '@/hooks/useAccountSettings'
import type { AiUsage } from '@/lib/api/account-settings'
import { formatShortDate } from '@/lib/format'

import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'

import {
  formatTokens,
  groupTotals,
  jobsIn,
  usageChart,
  usageDays,
  type GroupTotal,
} from './ai-usage'
import { AiUsageDays } from './AiUsageDays'
import { DailyBars } from './DailyBars'

interface GroupTilesProps {
  groups: GroupTotal[]
  selected: string | null
  onSelect: (group: string | null) => void
}

/** Tokens per kind of work; pressing one narrows the chart and the list to it. */
function GroupTiles({ groups, selected, onSelect }: GroupTilesProps): JSX.Element {
  return (
    <div
      role="group"
      aria-label="Kind of AI work"
      className="grid grid-cols-2 gap-2 @2xl:grid-cols-4"
    >
      {groups.map(({ key, name, color, tokens, share }) => {
        const isOn = key === selected
        return (
          <button
            key={key}
            type="button"
            aria-pressed={isOn}
            disabled={tokens === 0}
            onClick={() => onSelect(isOn ? null : key)}
            className={`rounded-xl border px-3.5 py-3 text-left transition-colors enabled:hover:bg-[var(--cat-hover)] ${
              isOn
                ? 'border-[var(--cat-ink-3)] bg-[var(--cat-hover)]'
                : 'border-[var(--cat-border)]'
            }`}
          >
            <span className="flex items-center gap-1.5 text-[12px] text-[var(--cat-ink-2)]">
              <span className="size-[9px] shrink-0 rounded-[3px]" style={{ background: color }} />
              <span className="truncate">{name}</span>
            </span>
            <span className="mt-1 flex items-baseline gap-1.5">
              <span className="text-[19px] font-semibold text-[var(--cat-ink)] tabular-nums">
                {formatTokens(tokens)}
              </span>
              <span className="text-[12px] text-[var(--cat-ink-3)] tabular-nums">{share}%</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** The totals, the daily bars and the day-by-day list of one account's AI work. */
export function AiUsageBody({ usage }: { usage: AiUsage }): JSX.Element {
  const [selected, setSelected] = useState<string | null>(null)
  const groups = useMemo(() => groupTotals(usage), [usage])
  const chart = useMemo(() => usageChart(usage, selected), [usage, selected])
  const days = useMemo(() => usageDays(jobsIn(usage, selected)), [usage, selected])
  if (usage.jobs.length === 0) {
    return (
      <p className="px-5 pb-4 text-[13px] text-[var(--cat-ink-3)]">
        No AI work in the last {usage.window_days} days. It appears here after the next analysis or
        agent task.
      </p>
    )
  }
  return (
    <>
      <div className="space-y-5 px-5 pb-5">
        <GroupTiles groups={groups} selected={selected} onSelect={setSelected} />
        <DailyBars name="ai-usage" data={chart} unit="tokens" format={formatTokens} />
        <p className="text-[12px] leading-relaxed text-[var(--cat-ink-3)]">
          Tokens are the pieces of text the AI reads and writes; 1,000 tokens are about 750 words.
          They are separate from your credits.
          {usage.counted_since &&
            ` Counting began on ${formatShortDate(usage.counted_since)}, so earlier days are empty.`}
        </p>
      </div>
      <AiUsageDays days={days} groups={groups} />
    </>
  )
}

/** Settings > Plan & usage: what the AI did each day, in tokens. */
export function AiUsageCard(): JSX.Element {
  const { data, isError } = useAiUsage()
  const total = data ? groupTotals(data).reduce((n, g) => n + g.tokens, 0) : 0
  const note = data
    ? `${formatTokens(total)} tokens in the last ${data.window_days} days`
    : undefined
  return (
    <SettingsCard title="AI usage each day" note={note} flush>
      <SettingsState
        what="AI usage"
        skeleton={
          <div className="px-5 pb-4">
            <SkeletonChart height={176} />
          </div>
        }
        isError={isError}
        ready={data !== undefined}
      >
        {data && <AiUsageBody usage={data} />}
      </SettingsState>
    </SettingsCard>
  )
}
