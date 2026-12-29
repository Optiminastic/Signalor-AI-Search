'use client'

import { useMemo } from 'react'

import type { PromptAnswers } from '@/features/catalyst/prompt-performance'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { buildTrend } from '@/features/catalyst/prompt-trend'
import { usePromptAnswerTexts } from '@/hooks/usePromptAnswerTexts'
import { useTrackedBrands } from '@/hooks/useTrackedBrands'

/** One prompt's answers by day with their full text and the tracked brands. */
export function usePromptTrend(
  item: TrackedPrompt,
  slug: string,
  results: PromptEngineResult[],
): PromptAnswers {
  const brands = useTrackedBrands(slug)
  const texts = usePromptAnswerTexts(slug, item.id, item.results)
  return useMemo(
    () => ({ brands, texts, points: buildTrend(results, texts, brands) }),
    [brands, texts, results],
  )
}
