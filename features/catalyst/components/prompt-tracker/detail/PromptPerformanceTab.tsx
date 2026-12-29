'use client'

import { useMemo } from 'react'

import { NoAnswers } from '@/features/catalyst/components/prompt-tracker/detail/NoAnswers'
import { promptEngines } from '@/features/catalyst/components/prompt-tracker/detail/overview/engine-choices'
import { ChangesCard } from '@/features/catalyst/components/prompt-tracker/detail/performance/ChangesCard'
import { CitedSitesCard } from '@/features/catalyst/components/prompt-tracker/detail/performance/CitedSitesCard'
import { EngineTable } from '@/features/catalyst/components/prompt-tracker/detail/performance/EngineTable'
import type { OpenAnswer } from '@/features/catalyst/components/prompt-tracker/detail/performance/open-answer'
import { RivalsCard } from '@/features/catalyst/components/prompt-tracker/detail/performance/RivalsCard'
import { SummaryCard } from '@/features/catalyst/components/prompt-tracker/detail/performance/SummaryCard'
import {
  RangeToolbar,
  type RangeProps,
} from '@/features/catalyst/components/prompt-tracker/detail/RangeToolbar'
import { allAnswers, engineRows, rivalRows } from '@/features/catalyst/prompt-performance'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { usePromptTrend } from '@/hooks/usePromptTrend'

interface PromptPerformanceTabProps extends RangeProps {
  item: TrackedPrompt
  slug: string
  /** Answers inside the date range. */
  results: PromptEngineResult[]
  /** Shows one answer in the Overview tab. */
  onOpenAnswer: OpenAnswer
}

/** How AI engines treat you on this prompt: by engine, against competitors, what moved, and sources. */
export function PromptPerformanceTab(props: PromptPerformanceTabProps): JSX.Element {
  const { item, slug, results, onOpenAnswer } = props
  const data = usePromptTrend(item, slug, results)
  const engines = useMemo(() => engineRows(promptEngines(item.results), data), [item, data])
  const rivals = useMemo(() => rivalRows(data), [data])
  return (
    <div className="space-y-3">
      <RangeToolbar
        filter={props.filter}
        onFilterChange={props.onFilterChange}
        points={data.points}
      />
      {data.points.length === 0 ? (
        <NoAnswers />
      ) : (
        <>
          <SummaryCard data={data} engines={engines} rivals={rivals} />
          <div className="@container">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-3 @4xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
              <EngineTable rows={engines} brands={data.brands} />
              <RivalsCard
                rows={rivals}
                answers={allAnswers(data.points).length}
                onOpenAnswer={onOpenAnswer}
              />
              <ChangesCard rows={engines} onOpenAnswer={onOpenAnswer} />
              <CitedSitesCard slug={slug} data={data} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
