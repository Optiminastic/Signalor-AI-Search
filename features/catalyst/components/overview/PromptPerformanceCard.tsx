'use client'

import Link from 'next/link'
import { useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { OverviewStat } from '@/features/catalyst/components/overview/OverviewStat'
import {
  PromptBand,
  STRENGTH_COLOR,
  type Strength,
} from '@/features/catalyst/components/overview/PromptBand'
import {
  averagePosition,
  promptBuckets,
  STRONG_AT,
  type PromptEntry,
} from '@/features/catalyst/overview-prompts'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { PromptsView } from '@/hooks/useOverviewData'
import { ArrowRight } from '@/lib/icons'

const HELP = `Each tracked prompt is checked on every AI engine. Strong: named in ${STRONG_AT}% or more of its answers; partial: named sometimes; not named: never. Position is where you appear, on average, when named.`
/** The accent for the headline share, the band's strongest shade. */
const ACCENT = 'text-[#0a8fb0] dark:text-[#3cc3e0]'

function Heading({ total }: { total: number }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <div className="flex items-start justify-between gap-3">
      <h2
        id="overview-prompts-heading"
        className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
      >
        Prompt performance
        <InfoTip text={HELP} />
      </h2>
      {total > 0 && (
        <Link
          href={`${brandPath('visibility')}?tab=prompts`}
          className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
        >
          All {total} prompts
          <ArrowRight size={14} strokeWidth={2} />
        </Link>
      )}
    </div>
  )
}

function TopStats({ prompts, named }: { prompts: PromptEntry[]; named: number }): JSX.Element {
  const share = prompts.length ? Math.round((named / prompts.length) * 100) : 0
  const position = averagePosition(prompts)
  return (
    <div className="grid grid-cols-3 gap-4">
      <OverviewStat value={`${share}%`} caption="of prompts name you" tone={ACCENT} />
      <OverviewStat value={position === null ? '-' : `#${position}`} caption="Average position" />
      <OverviewStat value={`${named}/${prompts.length}`} caption="Prompts named" />
    </div>
  )
}

const BUCKETS: { key: Strength; label: string }[] = [
  { key: 'strong', label: `Strong (${STRONG_AT}%+)` },
  { key: 'partial', label: 'Partial' },
  { key: 'missing', label: 'Not named' },
]

/** Strong / partial / not named counts, each with its band shade. */
function BottomStats({ prompts }: { prompts: PromptEntry[] }): JSX.Element {
  const buckets = promptBuckets(prompts)
  return (
    <dl className="grid grid-cols-3 gap-4">
      {BUCKETS.map(b => (
        <div key={b.key} className="min-w-0">
          <dd className="text-[19px] leading-none font-semibold text-[var(--cat-ink)] tabular-nums">
            {buckets[b.key]}
            <span className="ml-1 text-[11px] font-normal text-[var(--cat-ink-3)]">prompts</span>
          </dd>
          <dt className="mt-1.5 flex items-center gap-1.5 truncate text-[12px] text-[var(--cat-ink-3)]">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-[2px]"
              style={{ background: STRENGTH_COLOR[b.key] }}
            />
            {b.label}
          </dt>
        </div>
      ))}
    </dl>
  )
}

/** Your tracked prompts: the headline numbers, a stripe per prompt, and the strong/partial/missing split. */
export function PromptPerformanceCard({ prompts }: { prompts: PromptsView }): JSX.Element {
  const [active, setActive] = useState<number | null>(null)
  const { prompts: list, named } = prompts.data
  return (
    <section
      aria-labelledby="overview-prompts-heading"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Heading total={list.length} />
      <DataState
        isLoading={prompts.isLoading}
        isError={prompts.isError}
        isEmpty={list.length === 0}
        emptyTitle="No tracked prompts yet"
        emptyHint="Prompts appear here once your first analysis has run."
      >
        <TopStats prompts={list} named={named} />
        <PromptBand prompts={list} active={active} onActive={setActive} />
        <BottomStats prompts={list} />
      </DataState>
    </section>
  )
}
