'use client'

import { citationChanges, type ChangeRow } from '@/features/catalyst/overview-citation-changes'
import { useCitations } from '@/hooks/useCitations'
import type { RunSummary } from '@/lib/api/analyzer'

export interface ChangesView {
  rows: ChangeRow[]
  /** False when there is no earlier analysis to compare with. */
  hasPrevious: boolean
  isLoading: boolean
  isError: boolean
}

/**
 * Cited sources for the analysis shown (`slug`) compared with the one before it: the
 * second completed run when the shown one is the latest completed, else (the shown
 * one is still running) the latest completed.
 */
export function useCitationChanges(slug: string | undefined, runs: RunSummary[]): ChangesView {
  const current = useCitations(slug)
  const previousSlug = runs[0]?.slug === slug ? runs[1]?.slug : runs[0]?.slug
  const previous = useCitations(previousSlug)
  return {
    rows: current.data ? citationChanges(current.data, previous.data) : [],
    hasPrevious: Boolean(previous.data),
    isLoading: current.isLoading || (Boolean(previousSlug) && previous.isLoading),
    isError: current.isError,
  }
}
