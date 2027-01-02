'use client'

import { useMutation, useQuery, type UseQueryResult } from '@tanstack/react-query'

import { getFixes, getFixSheet, type FixList } from '@/lib/api/fixes'
import { saveBlob } from '@/lib/save-blob'

/** The analysis is still writing its fixes: look again after this long. */
const NOT_READY_MS = 15_000

/** Every open fix by group; pass no slug to skip the request. */
export function useFixes(slug: string | undefined): UseQueryResult<FixList> {
  return useQuery({
    queryKey: ['catalyst', 'fixes', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getFixes(slug as string),
    refetchInterval: query => (query.state.data?.ready === false ? NOT_READY_MS : false),
  })
}

/** Downloads the fixes as an Excel file. */
export function useFixSheet(slug: string | undefined): {
  download: () => void
  isPending: boolean
  isError: boolean
} {
  const { mutate, isPending, isError } = useMutation({
    mutationFn: async (run: string): Promise<void> =>
      saveBlob(await getFixSheet(run), `fixes-${run}.xlsx`),
  })
  return { download: () => slug && mutate(slug), isPending, isError }
}
