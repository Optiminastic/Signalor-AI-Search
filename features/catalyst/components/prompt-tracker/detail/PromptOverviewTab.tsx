'use client'

import { useMemo, useState } from 'react'

import { AnswerCard } from '@/features/catalyst/components/prompt-tracker/detail/AnswerCard'
import { PromptStatsCard } from '@/features/catalyst/components/prompt-tracker/detail/PromptStatsCard'
import type { DateFilter } from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import {
  brandRates,
  shareOfVoice,
  type TrackedBrand,
} from '@/features/catalyst/prompt-answer-brands'
import type { BrandStanding, PromptTotals } from '@/features/catalyst/prompt-detail-analytics'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { useAnswerTexts } from '@/hooks/useAnswerTexts'
import { useTrackedBrands } from '@/hooks/useTrackedBrands'

/** Answers shown at first and added per "Show more answers". */
const ANSWERS_PAGE = 10

function newestFirst(results: PromptEngineResult[]): PromptEngineResult[] {
  return [...results].sort((a, b) => (b.checkedAt || '').localeCompare(a.checkedAt || ''))
}

interface AnswersProps {
  shown: PromptEngineResult[]
  texts: Map<number, string>
  brands: TrackedBrand[]
}

function Answers({ shown, texts, brands }: AnswersProps): JSX.Element {
  if (shown.length === 0) {
    return (
      <p className="rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-6 text-[13px] text-[var(--cat-ink-3)]">
        No answers in this date range. Pick a longer range or run the prompt now.
      </p>
    )
  }
  return (
    <>
      {shown.map(result => (
        <AnswerCard
          key={result.id}
          result={result}
          text={texts.get(result.id) ?? result.snippet}
          brands={brands}
        />
      ))}
    </>
  )
}

interface PromptOverviewTabProps {
  item: TrackedPrompt
  slug: string
  results: PromptEngineResult[]
  totals: PromptTotals
  standing: BrandStanding
  filter: DateFilter
  onFilterChange: (filter: DateFilter) => void
}

export function PromptOverviewTab({
  item,
  slug,
  results,
  totals,
  standing,
  filter,
  onFilterChange,
}: PromptOverviewTabProps): JSX.Element {
  const [limit, setLimit] = useState(ANSWERS_PAGE)
  const brands = useTrackedBrands(slug)
  const ordered = useMemo(() => newestFirst(results), [results])
  const shown = ordered.slice(0, limit)
  const texts = useAnswerTexts(slug, item.id, shown)
  const rates = brandRates(
    ordered.map(result => ({ result, text: texts.get(result.id) ?? result.snippet })),
    brands,
  )
  return (
    <div className="space-y-5">
      <PromptStatsCard
        standing={{ ...standing, shareOfVoice: shareOfVoice(rates) }}
        totals={totals}
        rates={rates}
        filter={filter}
        onFilterChange={onFilterChange}
      />
      <Answers shown={shown} texts={texts} brands={brands} />
      {ordered.length > shown.length && (
        <button
          type="button"
          onClick={() => setLimit(l => l + ANSWERS_PAGE)}
          className="mx-auto block rounded-lg border border-[var(--cat-card-border)] px-4 py-2 text-[13px] text-[var(--cat-ink-2)] transition-colors hover:text-[var(--cat-ink)]"
        >
          Show more answers ({ordered.length - shown.length} left)
        </button>
      )}
    </div>
  )
}
