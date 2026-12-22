'use client'

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { ApiError } from '@/lib/api/client'
import {
  createDraft,
  getDraft,
  listDrafts,
  pushDraftToWordpress,
  saveDraft,
  type ContentDraft,
  type DraftChanges,
  type DraftSummary,
} from '@/lib/api/content-drafts'
import { queryKeys } from '@/lib/query-keys'

/** Writing a page takes the agent about a minute; check every few seconds. */
const GENERATING_POLL_MS = 4000

export function draftErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    const body = err.data as { detail?: unknown } | null
    if (body && typeof body.detail === 'string' && body.detail) return body.detail
  }
  return fallback
}

export function useDraftList(): { drafts: DraftSummary[]; isLoading: boolean; isError: boolean } {
  const { email, slug } = useActiveProject()
  const query = useQuery({
    queryKey: queryKeys.catalyst.contentDrafts(slug ?? ''),
    enabled: Boolean(email && slug),
    queryFn: () => listDrafts(slug as string, email as string),
    refetchInterval: q =>
      q.state.data?.some(d => d.status === 'generating') ? GENERATING_POLL_MS : false,
  })
  return { drafts: query.data ?? [], isLoading: query.isLoading, isError: query.isError }
}

export function useDraft(id: number | null): {
  draft: ContentDraft | undefined
  isLoading: boolean
  isError: boolean
} {
  const { email, slug } = useActiveProject()
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: queryKeys.catalyst.contentDraft(slug ?? '', id ?? 0),
    enabled: Boolean(email && slug && id),
    queryFn: async () => {
      const draft = await getDraft(slug as string, email as string, id as number)
      // Keep the list's status badge in step once the agent finishes.
      if (draft.status !== 'generating') {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.catalyst.contentDrafts(slug ?? ''),
        })
      }
      return draft
    },
    refetchInterval: q => (q.state.data?.status === 'generating' ? GENERATING_POLL_MS : false),
  })
  return { draft: query.data, isLoading: query.isLoading, isError: query.isError }
}

type CreateBody = { action_id: number } | { topic: string }

export function useCreateDraft(): UseMutationResult<ContentDraft, Error, CreateBody> {
  const { email, slug } = useActiveProject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateBody) => createDraft(slug as string, email as string, body),
    onSuccess: draft => {
      queryClient.setQueryData(queryKeys.catalyst.contentDraft(slug ?? '', draft.id), draft)
      void queryClient.invalidateQueries({ queryKey: queryKeys.catalyst.contentDrafts(slug ?? '') })
    },
  })
}

export function useSaveDraft(id: number): UseMutationResult<ContentDraft, Error, DraftChanges> {
  const { email, slug } = useActiveProject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (changes: DraftChanges) =>
      saveDraft(slug as string, email as string, { id, ...changes }),
    onSuccess: draft => {
      queryClient.setQueryData(queryKeys.catalyst.contentDraft(slug ?? '', id), draft)
      void queryClient.invalidateQueries({ queryKey: queryKeys.catalyst.contentDrafts(slug ?? '') })
    },
  })
}

export function usePushToWordpress(id: number): UseMutationResult<ContentDraft, Error, void> {
  const { email, slug } = useActiveProject()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => pushDraftToWordpress(slug as string, email as string, id),
    onSuccess: draft =>
      queryClient.setQueryData(queryKeys.catalyst.contentDraft(slug ?? '', id), draft),
  })
}
