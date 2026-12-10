'use client'

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import {
  addCalendarEntry,
  deleteDraft,
  saveDraft,
  getCalendar,
  publishDraft,
  writeDraftNow,
  type CalendarEntryInput,
  type ContentCalendar,
  type ContentDraft,
} from '@/lib/api/content-drafts'
import { queryKeys } from '@/lib/query-keys'

const WRITING_POLL_MS = 5000

export function useContentCalendar(
  start: string | null,
  days = 7,
): {
  calendar: ContentCalendar | undefined
  isLoading: boolean
  isError: boolean
} {
  const { email, slug } = useActiveProject()
  const query = useQuery({
    queryKey: queryKeys.catalyst.contentCalendar(slug ?? '', `${start ?? 'this-week'}:${days}`),
    enabled: Boolean(email && slug),
    queryFn: () => getCalendar(slug as string, email as string, { start, days }),
    refetchInterval: q =>
      q.state.data?.entries.some(e => e.status === 'generating') ? WRITING_POLL_MS : false,
  })
  return { calendar: query.data, isLoading: query.isLoading, isError: query.isError }
}

/** Every draft view (list, calendar weeks, the open draft) may show a changed entry. */
function useRefreshContent(): () => void {
  const { slug } = useActiveProject()
  const queryClient = useQueryClient()
  return () => {
    for (const key of ['content-calendar', 'content-drafts', 'content-draft']) {
      void queryClient.invalidateQueries({ queryKey: ['catalyst', key, slug ?? ''] })
    }
  }
}

export function useCalendarActions(): {
  add: UseMutationResult<ContentDraft, Error, CalendarEntryInput>
  writeNow: UseMutationResult<ContentDraft, Error, number>
  rewrite: UseMutationResult<ContentDraft, Error, number>
  publish: UseMutationResult<ContentDraft, Error, { id: number; url: string }>
  /** `day: null` takes it off the calendar (back to the ideas rail). */
  move: UseMutationResult<ContentDraft, Error, { id: number; day: string | null }>
  remove: UseMutationResult<void, Error, number>
} {
  const { email, slug } = useActiveProject()
  const refresh = useRefreshContent()
  const s = slug as string
  const e = email as string
  return {
    add: useMutation({ mutationFn: entry => addCalendarEntry(s, e, entry), onSettled: refresh }),
    writeNow: useMutation({
      mutationFn: (id: number) => writeDraftNow(s, e, { id }),
      onSettled: refresh,
    }),
    rewrite: useMutation({
      mutationFn: (id: number) => writeDraftNow(s, e, { id, rewrite: true }),
      onSettled: refresh,
    }),
    publish: useMutation({
      mutationFn: (args: { id: number; url: string }) => publishDraft(s, e, args),
      onSettled: refresh,
    }),
    move: useMutation({
      mutationFn: ({ id, day }: { id: number; day: string | null }) =>
        saveDraft(s, e, { id, scheduled_for: day }),
      onSettled: refresh,
    }),
    remove: useMutation({ mutationFn: (id: number) => deleteDraft(s, e, id), onSettled: refresh }),
  }
}
