'use client'

import { useActiveProject } from '@/hooks/useActiveProject'
import type { RunSummary } from '@/lib/api/analyzer'

/** The most past analyses the Overview reads (the chart's "All" range). */
export const OVERVIEW_MAX_RUNS = 12

interface CompletedRuns {
  /** The active brand's completed analyses, newest first, at most `limit`. */
  runs: RunSummary[]
  isLoading: boolean
}

/** Completed analyses of the active brand, from the runs list useActiveProject already loads. */
export function useCompletedRuns(limit = OVERVIEW_MAX_RUNS): CompletedRuns {
  const { runs, isLoading } = useActiveProject()
  return {
    runs: runs.filter(r => r.status === 'complete').slice(0, limit),
    isLoading,
  }
}
