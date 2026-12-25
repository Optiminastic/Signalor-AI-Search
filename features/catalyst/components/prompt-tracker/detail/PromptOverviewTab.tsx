'use client'

import { useMemo, useState } from 'react'

import { AnswerPanel } from '@/features/catalyst/components/prompt-tracker/detail/overview/AnswerPanel'
import {
  engineChoices,
  promptEngines,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/engine-choices'
import {
  EngineButtons,
  type EngineChoice,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/EngineButtons'
import { TrendCard } from '@/features/catalyst/components/prompt-tracker/detail/overview/TrendCard'
import { RangeTabs } from '@/features/catalyst/components/prompt-tracker/detail/RangeTabs'
import type { DateFilter } from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import {
  brandRates,
  shareOfVoice,
  type TrackedBrand,
} from '@/features/catalyst/prompt-answer-brands'
import type { PromptTotals } from '@/features/catalyst/prompt-detail-analytics'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { buildTrend, type TrendPoint } from '@/features/catalyst/prompt-trend'
import { usePromptAnswerTexts } from '@/hooks/usePromptAnswerTexts'
import { useTrackedBrands } from '@/hooks/useTrackedBrands'

interface PromptOverviewTabProps {
  item: TrackedPrompt
  slug: string
  /** Answers inside the date range. */
  results: PromptEngineResult[]
  totals: PromptTotals
  filter: DateFilter
  onFilterChange: (filter: DateFilter) => void
}

interface OverviewData {
  brands: TrackedBrand[]
  texts: Map<number, string>
  points: TrendPoint[]
  shareOfVoice: number
}

function useOverviewData(
  item: TrackedPrompt,
  slug: string,
  results: PromptEngineResult[],
): OverviewData {
  const brands = useTrackedBrands(slug)
  const texts = usePromptAnswerTexts(slug, item.id, item.results)
  return useMemo(() => {
    const points = buildTrend(results, texts, brands)
    const counted = points.flatMap(p => p.answers)
    const rates = brandRates(
      counted.map(result => ({ result, text: texts.get(result.id) ?? result.snippet })),
      brands,
    )
    return { brands, texts, points, shareOfVoice: shareOfVoice(rates) }
  }, [brands, texts, results])
}

function Toolbar({
  filter,
  onFilterChange,
  points,
}: Pick<PromptOverviewTabProps, 'filter' | 'onFilterChange'> & {
  points: TrendPoint[]
}): JSX.Element {
  const answers = points.reduce((n, p) => n + p.answers.length, 0)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <RangeTabs filter={filter} onChange={onFilterChange} />
      <p className="text-[13px] text-[var(--cat-ink-3)] tabular-nums">
        {answers} {answers === 1 ? 'answer' : 'answers'} · {points.length}{' '}
        {points.length === 1 ? 'day' : 'days'} with results
      </p>
    </div>
  )
}

function Empty(): JSX.Element {
  return (
    <p className="rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-6 text-[13px] text-[var(--cat-ink-3)]">
      No answers in this date range. Pick a longer range or run the prompt now.
    </p>
  )
}

interface Selection {
  point: TrendPoint | undefined
  choices: EngineChoice[]
  chosen: EngineChoice | undefined
  pickDay: (key: string) => void
  pickEngine: (engine: string) => void
}

/** The day (latest unless one is picked) and the engine whose answer is shown. */
function useSelection(item: TrackedPrompt, data: OverviewData): Selection {
  const [pickedDay, pickDay] = useState<string | null>(null)
  const [pickedEngine, pickEngine] = useState<string | null>(null)
  const { points, brands, texts } = data
  const point = points.find(p => p.key === pickedDay) ?? points[points.length - 1]
  const choices = engineChoices(promptEngines(item.results), point, { texts, brands })
  const chosen =
    choices.find(c => c.engine === pickedEngine && c.result) ??
    choices.find(c => c.result) ??
    choices[0]
  return { point, choices, chosen, pickDay, pickEngine }
}

/** Mentions and citations by day, then one engine's answer on a chosen day. */
export function PromptOverviewTab(props: PromptOverviewTabProps): JSX.Element {
  const { item, slug, results, totals } = props
  const data = useOverviewData(item, slug, results)
  const { point, choices, chosen, pickDay, pickEngine } = useSelection(item, data)
  const answer = chosen?.result
  return (
    <div className="space-y-4">
      <Toolbar filter={props.filter} onFilterChange={props.onFilterChange} points={data.points} />
      {!point || !chosen ? (
        <Empty />
      ) : (
        <>
          <TrendCard
            brands={data.brands}
            points={data.points}
            headline={{ avgPosition: totals.avgPosition, shareOfVoice: data.shareOfVoice }}
            onPickDay={pickDay}
          />
          <EngineButtons choices={choices} selected={chosen.engine} onSelect={pickEngine} />
          <AnswerPanel
            engineLabel={chosen.label}
            result={answer}
            text={answer ? (data.texts.get(answer.id) ?? answer.snippet) : ''}
            brands={data.brands}
            day={{ points: data.points, selected: point.key, onSelect: pickDay }}
          />
        </>
      )}
    </div>
  )
}
