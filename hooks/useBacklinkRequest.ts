import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import {
  cancelBacklinkRequest,
  requestBacklink,
  type RequestChange,
} from '@/lib/api/backlink-requests'
import { ApiError } from '@/lib/api/client'
import type { CitationGaps } from '@/lib/api/prompts'

/** The list with one site's request changed. Exported for tests. */
export function applyRequest(data: CitationGaps, change: RequestChange): CitationGaps {
  return {
    ...data,
    requests: change.requests,
    targets: data.targets.map(gap =>
      gap.domain === change.domain
        ? { ...gap, request: change.request, can_request: change.request === null }
        : gap,
    ),
  }
}

interface BacklinkRequestActions {
  request: (domain: string) => void
  cancel: (domain: string) => void
  isSaving: boolean
}

/** Ask for a backlink on a site, or take the request back. Updates every open list in place. */
export function useBacklinkRequest(slug: string | undefined): BacklinkRequestActions {
  const client = useQueryClient()
  const { mutate, isPending } = useMutation({
    mutationFn: async (vars: { domain: string; cancel: boolean }): Promise<RequestChange> =>
      vars.cancel
        ? cancelBacklinkRequest(slug as string, vars.domain)
        : requestBacklink(slug as string, vars.domain),
    // Written into the saved lists: reading them again would repeat a paid check per site.
    onSuccess: change => {
      client.setQueriesData<CitationGaps>(
        { queryKey: ['catalyst', 'citation-gaps', slug ?? ''] },
        old => (old ? applyRequest(old, change) : old),
      )
    },
    onError: error => {
      toast.error(error instanceof ApiError ? error.message : 'That didn’t work. Try again.')
    },
  })
  return {
    request: domain => slug && mutate({ domain, cancel: false }),
    cancel: domain => slug && mutate({ domain, cancel: true }),
    isSaving: isPending,
  }
}
