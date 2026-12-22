'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

import { answersJustLanded, invalidatePromptDerived } from '@/lib/prompt-derived'

/**
 * When the prompt list stops waiting on engine answers, refresh everything computed from
 * them. Adding or rechecking a prompt refreshes these once at the click, before any answer
 * exists, so without this the Overview keeps the numbers from before the answers.
 */
export function useRefreshOnAnswers(
  slug: string | undefined,
  hasPending: boolean | undefined,
): void {
  const queryClient = useQueryClient()
  const wasPending = useRef<boolean | undefined>(undefined)
  useEffect(() => {
    if (hasPending === undefined) return
    if (slug && answersJustLanded(wasPending.current, hasPending)) {
      invalidatePromptDerived(queryClient, slug)
    }
    wasPending.current = hasPending
  }, [hasPending, slug, queryClient])
}
