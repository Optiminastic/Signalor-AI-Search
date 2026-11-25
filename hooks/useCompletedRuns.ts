'use client'

import { useActiveProject } from '@/hooks/useActiveProject'
import type { RunSummary } from '@/lib/api/analyzer'

/** How many past analyses the Overview reads (trend points). */
export const OVERVIEW_RUNS = 8

interface CompletedRuns {
  /** The active brand's completed analyses, newest first, at most OVERVIEW_RUNS. */
  runs: RunSummary[]
  isLoading: boolean
}

/** Completed analyses of the active brand, from the runs list useActiveProject already loads. */
export function useCompletedRuns(): CompletedRuns {
  const { runs, isLoading } = useActiveProject()
  return {
    runs: runs.filter(r => r.status === 'complete').slice(0, OVERVIEW_RUNS),
    isLoading,
  }
}
