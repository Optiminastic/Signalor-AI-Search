'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'next/navigation'

import { loadErrorMessage } from '@/features/catalyst/agent-approvals'
import {
  getCommunity,
  type CommunityPlatform,
  type CommunityReport,
} from '@/lib/api/agent-mode-community'
import { checkPromptPresenceNow } from '@/lib/api/agent-mode-prompt-presence'
import { queryKeys } from '@/lib/query-keys'

/** While the weekly search runs, look again this often. */
const CHECKING_REFRESH_MS = 15_000

export interface CommunityState {
  orgSlug: string
  report: CommunityReport | null
  isLoading: boolean
  loadError: string | null
}

/** The Social page data for the brand in the URL (`/dashboard/<slug>/socials/<platform>`). */
export function useCommunity(platform: CommunityPlatform): CommunityState {
  const params = useParams()
  const orgSlug = typeof params?.slug === 'string' ? params.slug : ''
  const query = useQuery({
    queryKey: queryKeys.agentMode.community(orgSlug, platform),
    queryFn: () => getCommunity(orgSlug, platform),
    enabled: Boolean(orgSlug),
    refetchInterval: q => (q.state.data?.checking ? CHECKING_REFRESH_MS : false),
  })
  return {
    orgSlug,
    report: query.data ?? null,
    isLoading: query.isLoading,
    loadError: query.error ? loadErrorMessage(query.error) : null,
  }
}

export interface CommunityRefresh {
  refresh: () => void
  refreshing: boolean
  refreshError: string | null
}

/** Re-run the weekly search now (the backend allows one an hour), then reload both Social pages. */
export function useCommunityRefresh(orgSlug: string): CommunityRefresh {
  const queryClient = useQueryClient()
  const check = useMutation({
    mutationFn: () => checkPromptPresenceNow(orgSlug),
    retry: false,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.agentMode.all(orgSlug), 'community'],
      }),
  })
  return {
    refresh: () => check.mutate(),
    refreshing: check.isPending,
    refreshError: check.error ? loadErrorMessage(check.error) : null,
  }
}
