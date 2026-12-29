'use client'

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'

import { NoAnswers } from '@/features/catalyst/components/prompt-tracker/detail/NoAnswers'
import { AnswerPanel } from '@/features/catalyst/components/prompt-tracker/detail/overview/AnswerPanel'
import {
  engineChoices,
  promptEngines,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/engine-choices'
import type { EngineChoice } from '@/features/catalyst/components/prompt-tracker/detail/overview/EngineTabs'
import { TrendCard } from '@/features/catalyst/components/prompt-tracker/detail/overview/TrendCard'
import type { AnswerRef } from '@/features/catalyst/components/prompt-tracker/detail/performance/open-answer'
import {
  RangeToolbar,
  type RangeProps,
} from '@/features/catalyst/components/prompt-tracker/detail/RangeToolbar'
import { brandRates, shareOfVoice } from '@/features/catalyst/prompt-answer-brands'
import type { PromptTotals } from '@/features/catalyst/prompt-detail-analytics'
import type { PromptAnswers } from '@/features/catalyst/prompt-performance'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import type { TrendPoint } from '@/features/catalyst/prompt-trend'
import { usePromptTrend } from '@/hooks/usePromptTrend'

interface PromptOverviewTabProps extends RangeProps {
  item: TrackedPrompt
  slug: string
  /** Answers inside the date range. */
  results: PromptEngineResult[]
  totals: PromptTotals
  /** The answer to open on, when another tab links to one. */
  focus: AnswerRef | null
}

interface OverviewData extends PromptAnswers {
  shareOfVoice: number
}

function useOverviewData(
  item: TrackedPrompt,
  slug: string,
  results: PromptEngineResult[],
): OverviewData {
  const data = usePromptTrend(item, slug, results)
  return useMemo(() => {
    const answers = data.points
      .flatMap(p => p.answers)
      .map(result => ({ result, text: data.texts.get(result.id) ?? result.snippet }))
    return { ...data, shareOfVoice: shareOfVoice(brandRates(answers, data.brands)) }
  }, [data])
}

interface Selection {
  point: TrendPoint | undefined
  choices: EngineChoice[]
  chosen: EngineChoice | undefined
  pickDay: (key: string) => void
  pickEngine: (engine: string) => void
}

/** The day (latest unless one is picked) and the engine whose answer is shown. */
function useSelection(item: TrackedPrompt, data: OverviewData, focus: AnswerRef | null): Selection {
  const [pickedDay, pickDay] = useState<string | null>(focus?.key ?? null)
  const [pickedEngine, pickEngine] = useState<string | null>(focus?.engine ?? null)
  const { points, brands, texts } = data
  const point = points.find(p => p.key === pickedDay) ?? points[points.length - 1]
  const choices = engineChoices(promptEngines(item.results), point, { texts, brands })
  const chosen =
    choices.find(c => c.engine === pickedEngine && c.result) ??
    choices.find(c => c.result) ??
    choices[0]
  return { point, choices, chosen, pickDay, pickEngine }
}

/** Brings the answer into view when the tab opens on one. */
function useScrollTo(focus: AnswerRef | null): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (focus) ref.current?.scrollIntoView({ block: 'start' })
  }, [focus])
  return ref
}

/** Mentions and citations by day, then one engine's answer on a chosen day. */
export function PromptOverviewTab(props: PromptOverviewTabProps): JSX.Element {
  const { item, slug, results, totals } = props
  const data = useOverviewData(item, slug, results)
  const { point, choices, chosen, pickDay, pickEngine } = useSelection(item, data, props.focus)
  const answer = chosen?.result
  const answerRef = useScrollTo(props.focus)
  return (
    <div className="space-y-3">
      <RangeToolbar
        filter={props.filter}
        onFilterChange={props.onFilterChange}
        points={data.points}
      />
      {!point || !chosen ? (
        <NoAnswers />
      ) : (
        <>
          <TrendCard
            brands={data.brands}
            points={data.points}
            headline={{ avgPosition: totals.avgPosition, shareOfVoice: data.shareOfVoice }}
            onPickDay={pickDay}
          />
          <div ref={answerRef} className="scroll-mt-4">
            <AnswerPanel
              engines={{ choices, selected: chosen.engine, onSelect: pickEngine }}
              text={answer ? (data.texts.get(answer.id) ?? answer.snippet) : ''}
              brands={data.brands}
              day={{ points: data.points, selected: point.key, onSelect: pickDay }}
            />
          </div>
        </>
      )}
    </div>
  )
}
