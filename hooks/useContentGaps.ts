'use client'

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import {
  dismissGap,
  draftGap,
  listGaps,
  refreshGaps,
  type ContentDraft,
  type ContentGap,
} from '@/lib/api/content-drafts'
import { queryKeys } from '@/lib/query-keys'

interface GapsState {
  gaps: ContentGap[]
  refreshedAt: string | null
  isLoading: boolean
  isError: boolean
}

export function useContentGaps(): GapsState {
  const { email, slug } = useActiveProject()
  const query = useQuery({
    queryKey: queryKeys.catalyst.contentGaps(slug ?? ''),
    enabled: Boolean(email && slug),
    queryFn: () => listGaps(slug as string, email as string),
  })
  return {
    gaps: query.data?.gaps ?? [],
    refreshedAt: query.data?.refreshedAt ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
  }
}

/** Refresh, dismiss and draft gaps; each refreshes the gap list (and drafts, when one is written). */
export function useGapActions(): {
  refresh: UseMutationResult<ContentGap[], Error, void>
  dismiss: UseMutationResult<void, Error, number>
  draft: UseMutationResult<ContentDraft, Error, number>
} {
  const { email, slug } = useActiveProject()
  const queryClient = useQueryClient()
  const s = slug as string
  const e = email as string
  const settle = (): void => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.catalyst.contentGaps(slug ?? '') })
    void queryClient.invalidateQueries({ queryKey: queryKeys.catalyst.contentDrafts(slug ?? '') })
  }
  return {
    refresh: useMutation({ mutationFn: () => refreshGaps(s, e), onSettled: settle }),
    dismiss: useMutation({ mutationFn: (id: number) => dismissGap(s, e, id), onSettled: settle }),
    draft: useMutation({ mutationFn: (id: number) => draftGap(s, e, id), onSettled: settle }),
  }
}
