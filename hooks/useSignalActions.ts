'use client'

import { useQuery } from '@tanstack/react-query'

import { SAMPLE_ACTIONS, SAMPLE_AI_VISITS } from '@/features/catalyst/signals/signals-sample'
import type { AiVisits, SignalAction } from '@/features/catalyst/signals/signals-types'
import { useActiveProject } from '@/hooks/useActiveProject'
import { getSignalActions } from '@/lib/api/signals'
import { env } from '@/lib/env'

// Design previews (NEXT_PUBLIC_OVERVIEW_DEMO) show sample actions instead of the API.
const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'

export interface SignalActions {
  actions: SignalAction[]
  /** Visits from AI answers; null when the brand has no tracker sending visits. */
  aiVisits: AiVisits | null
  /** True while the screens show sample data (design previews). */
  isSample: boolean
  isLoading: boolean
  isError: boolean
}

/**
 * The actions the Outcomes tab shows: the brand's action ledger from the API, or
 * sample actions in design previews. Every Outcomes screen reads through here.
 */
export function useSignalActions(): SignalActions {
  const { slug, isLoading: projectLoading } = useActiveProject()
  const query = useQuery({
    queryKey: ['catalyst', 'signal-actions', slug ?? ''],
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getSignalActions(slug as string),
  })
  if (DEMO) {
    return {
      actions: SAMPLE_ACTIONS,
      aiVisits: SAMPLE_AI_VISITS,
      isSample: true,
      isLoading: false,
      isError: false,
    }
  }
  return {
    actions: query.data?.actions ?? [],
    aiVisits: query.data?.aiVisits ?? null,
    isSample: false,
    isLoading: projectLoading || query.isLoading,
    isError: query.isError,
  }
}
