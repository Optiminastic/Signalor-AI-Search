'use client'

import { useQueries } from '@tanstack/react-query'

import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import { getPromptResult } from '@/lib/api/prompts'
import { queryKeys } from '@/lib/query-keys'

const FULL_TEXT_STALE_MS = 5 * 60_000

/**
 * The full text of each answer. The prompt list caps answers at 500 characters,
 * so each shown answer is fetched once in full (cached, shared with the answer
 * dialog). Until it arrives, the capped text stands in.
 */
export function useAnswerTexts(
  slug: string,
  trackId: number,
  results: PromptEngineResult[],
): Map<number, string> {
  const queries = useQueries({
    queries: results.map(result => ({
      queryKey: queryKeys.catalyst.promptResult(slug, trackId, result.id),
      enabled: Boolean(slug),
      queryFn: () => getPromptResult(slug, trackId, result.id),
      staleTime: FULL_TEXT_STALE_MS,
    })),
  })
  return new Map(
    results.map((result, i) => [result.id, queries[i]?.data?.response_text || result.snippet]),
  )
}
