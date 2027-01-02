'use client'

import { AnswerDayPicker } from '@/features/catalyst/components/prompt-tracker/detail/overview/AnswerDayPicker'
import { AnswerStatus } from '@/features/catalyst/components/prompt-tracker/detail/overview/AnswerStatus'
import {
  EngineTabs,
  type EngineTabsProps,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/EngineTabs'
import {
  InThisAnswer,
  type AnswerBrandRow,
} from '@/features/catalyst/components/prompt-tracker/detail/overview/InThisAnswer'
import { longDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import { ResponseText } from '@/features/catalyst/components/prompt-tracker/ResponseText'
import { answerBrands, type TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import { brandColor, type TrendPoint } from '@/features/catalyst/prompt-trend'
import { useBrandTerms } from '@/hooks/useBrandTerms'

/** Both halves share one height and scroll inside it, so neither outgrows the other. */
const PANE = 'max-h-[380px] overflow-y-auto'

export interface AnswerPanelProps {
  engines: EngineTabsProps
  text: string
  brands: TrackedBrand[]
  day: { points: TrendPoint[]; selected: string; onSelect: (key: string) => void }
}

function AnswerText({ text, result }: { text: string; result: PromptEngineResult }): JSX.Element {
  const terms = useBrandTerms(result.citations)
  if (!text) {
    return (
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">
        No response text was captured for this run.
      </p>
    )
  }
  return <ResponseText text={text} terms={terms} />
}

function rowsFor(
  result: PromptEngineResult,
  text: string,
  brands: TrackedBrand[],
): AnswerBrandRow[] {
  const found = answerBrands({ text, result, brands })
  return found.map(brand => ({
    brand,
    color: brandColor(brands.findIndex(b => b.name === brand.name && b.domain === brand.domain)),
  }))
}

/** One engine's answer on the chosen day, with tabs for the other engines. */
export function AnswerPanel({ engines, text, brands, day }: AnswerPanelProps): JSX.Element {
  const point = day.points.find(p => p.key === day.selected)
  const chosen = engines.choices.find(c => c.engine === engines.selected)
  const result = chosen?.result
  return (
    <section className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <EngineTabs {...engines} />
        <AnswerDayPicker points={day.points} selected={day.selected} onSelect={day.onSelect} />
      </header>
      {chosen && result ? (
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,30%)] lg:gap-0">
          <div className="min-w-0 space-y-3 lg:pr-6">
            <AnswerStatus choice={chosen} />
            <div
              key={result.id}
              role="region"
              aria-label={`${chosen.label}'s response`}
              tabIndex={0}
              className={`${PANE} pr-3`}
            >
              <AnswerText text={text} result={result} />
            </div>
          </div>
          <div className="min-w-0 border-t border-[var(--cat-border)] pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <div className={`${PANE} pr-2 lg:max-h-[411px]`}>
              <InThisAnswer rows={rowsFor(result, text, brands)} citations={result.citations} />
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-[12.5px] text-[var(--cat-ink-3)]">
          {chosen?.label ?? 'This engine'} gave no response on{' '}
          {point ? longDate(point.time) : 'this day'}. Pick another day or engine.
        </p>
      )}
    </section>
  )
}
