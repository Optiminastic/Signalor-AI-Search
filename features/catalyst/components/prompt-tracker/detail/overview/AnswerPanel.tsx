'use client'

import { useState } from 'react'

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { AnswerDayPicker } from '@/features/catalyst/components/prompt-tracker/detail/overview/AnswerDayPicker'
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

/** Answers longer than this are folded until "Show full answer". */
const FOLD_CHARS = 900

export interface AnswerPanelProps {
  engineLabel: string
  result: PromptEngineResult | undefined
  text: string
  brands: TrackedBrand[]
  day: { points: TrendPoint[]; selected: string; onSelect: (key: string) => void }
}

function AnswerText({ text, result }: { text: string; result: PromptEngineResult }): JSX.Element {
  const [open, setOpen] = useState(false)
  const terms = useBrandTerms(result.citations)
  if (!text) {
    return (
      <p className="text-[13.5px] text-[var(--cat-ink-3)]">
        No answer text was captured for this run.
      </p>
    )
  }
  const folded = !open && text.length > FOLD_CHARS
  return (
    <div>
      <div
        className={`text-[14.5px] leading-relaxed text-[var(--cat-ink-2)] ${folded ? 'max-h-[230px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_65%,transparent)]' : ''}`}
      >
        <ResponseText text={text} terms={terms} />
      </div>
      {text.length > FOLD_CHARS && (
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className="mt-3 text-[13.5px] font-medium text-[#2f6bd8] hover:underline"
        >
          {open ? 'Show less' : 'Show full answer'}
        </button>
      )}
    </div>
  )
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

/** The chosen engine's answer on the chosen day, with the brands it names. */
export function AnswerPanel({
  engineLabel,
  result,
  text,
  brands,
  day,
}: AnswerPanelProps): JSX.Element {
  const point = day.points.find(p => p.key === day.selected)
  return (
    <section className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-3 text-[15px] font-semibold text-[var(--cat-ink)]">
          <EngineLogo name={engineLabel} size={24} />
          {engineLabel}&rsquo;s answer
        </h3>
        <AnswerDayPicker points={day.points} selected={day.selected} onSelect={day.onSelect} />
      </header>
      {result ? (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,30%)]">
          <AnswerText key={result.id} text={text} result={result} />
          <InThisAnswer rows={rowsFor(result, text, brands)} citations={result.citations} />
        </div>
      ) : (
        <p className="mt-6 text-[13.5px] text-[var(--cat-ink-3)]">
          {engineLabel} gave no answer on {point ? longDate(point.time) : 'this day'}. Pick another
          day or engine.
        </p>
      )}
    </section>
  )
}
