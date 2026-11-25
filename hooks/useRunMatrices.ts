'use client'

import { useQueries } from '@tanstack/react-query'

import { getVisibilityMatrix, type VisibilityMatrix } from '@/lib/api/prompts'
import { queryKeys } from '@/lib/query-keys'

/** A completed run's matrix never changes, so it's fetched once per session. */
const ONE_HOUR_MS = 60 * 60 * 1000

interface RunMatrices {
  /** One matrix per slug, in the same order; undefined while loading or on error. */
  matrices: (VisibilityMatrix | undefined)[]
  isLoading: boolean
  isError: boolean
}

/** The raw competitor matrix for each run slug (brand + competitors × engines). */
export function useRunMatrices(slugs: string[]): RunMatrices {
  const results = useQueries({
    queries: slugs.map(slug => ({
      queryKey: queryKeys.catalyst.visibilityMatrix(slug),
      queryFn: () => getVisibilityMatrix(slug),
      staleTime: ONE_HOUR_MS,
    })),
  })
  return {
    matrices: results.map(r => r.data),
    isLoading: results.some(r => r.isLoading),
    isError: results.some(r => r.isError),
  }
}
