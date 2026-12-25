'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import { getPromptAnswerTexts } from '@/lib/api/prompts'
import { queryKeys } from '@/lib/query-keys'

const TEXTS_STALE_MS = 5 * 60_000

function newestId(results: PromptEngineResult[]): number {
  return results.reduce((max, r) => Math.max(max, r.id), 0)
}

/**
 * The full text of every answer to one prompt, in one call. The prompt list caps
 * answers at 500 characters; until the full texts arrive (or if the call fails)
 * the capped text stands in.
 */
export function usePromptAnswerTexts(
  slug: string,
  trackId: number,
  results: PromptEngineResult[],
): Map<number, string> {
  const { data } = useQuery({
    queryKey: queryKeys.catalyst.promptTexts(slug, trackId, newestId(results)),
    enabled: Boolean(slug),
    queryFn: () => getPromptAnswerTexts(slug, trackId),
    staleTime: TEXTS_STALE_MS,
  })
  return useMemo(() => {
    const full = new Map((data ?? []).map(row => [row.id, row.text]))
    return new Map(results.map(r => [r.id, full.get(r.id) || r.snippet]))
  }, [data, results])
}
