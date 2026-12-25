'use client'

import { citationChanges, type ChangeRow } from '@/features/catalyst/overview-citation-changes'
import { useCitations } from '@/hooks/useCitations'

export interface ChangesView {
  rows: ChangeRow[]
  /** False when there is no earlier analysis to compare with. */
  hasPrevious: boolean
  isLoading: boolean
  isError: boolean
}

/**
 * Cited sources for the analysis shown (`slug`) compared with the one before it. The
 * backend picks that analysis, so the comparison stays until the next one.
 */
export function useCitationChanges(slug: string | undefined): ChangesView {
  const { data, isLoading, isError } = useCitations(slug)
  return {
    rows: data ? citationChanges(data, data.previous) : [],
    hasPrevious: Boolean(data?.previous),
    isLoading,
    isError,
  }
}
