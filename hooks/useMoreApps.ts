'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { loadErrorMessage } from '@/features/catalyst/agent-approvals'
import {
  connectAppLink,
  disconnectApp,
  listMoreApps,
  type MoreApp,
} from '@/lib/api/agent-mode-connectors'
import { queryKeys } from '@/lib/query-keys'

export interface MoreAppsState {
  /** False when the section should not show at all (not set up, or not on this plan). */
  available: boolean
  apps: MoreApp[]
  /** The first load of the list is still in flight. */
  isLoading: boolean
  connect: (app: string) => void
  disconnect: (app: string) => void
  /** The app being connected or disconnected right now. */
  busyApp: string | null
  error: string | null
}

export interface MoreAppsOptions {
  /** Open the provider's sign-in in a new tab, leaving this page where it is. */
  newTab?: boolean
  /** Refetch on this interval (ms), so a connect finished in another tab shows up. */
  pollMs?: number
}

/** A brand's extra apps: their state, and connecting or disconnecting one. */
export function useMoreApps(
  orgSlug: string,
  { newTab = false, pollMs }: MoreAppsOptions = {},
): MoreAppsState {
  const queryClient = useQueryClient()
  const key = queryKeys.agentMode.moreApps(orgSlug)
  const list = useQuery({
    queryKey: key,
    queryFn: () => listMoreApps(orgSlug),
    enabled: Boolean(orgSlug),
    retry: false,
    refetchInterval: pollMs,
  })
  const connect = useMutation({
    mutationFn: (app: string) => connectAppLink(orgSlug, app),
    retry: false,
    // The provider's own sign-in page; it sends the owner back to Integrations.
    onSuccess: url =>
      newTab ? window.open(url, '_blank', 'noopener') : window.location.assign(url),
  })
  const disconnect = useMutation({
    mutationFn: (app: string) => disconnectApp(orgSlug, app),
    retry: false,
    onSettled: () => void queryClient.invalidateQueries({ queryKey: key }),
  })
  // A list that could not be read is told apart from one that is simply not switched on.
  const failed = connect.error ?? disconnect.error ?? list.error
  const busy = connect.isPending
    ? connect.variables
    : disconnect.isPending
      ? disconnect.variables
      : null
  return {
    available: list.data?.available ?? false,
    apps: list.data?.apps ?? [],
    isLoading: list.isLoading,
    connect: app => connect.mutate(app),
    disconnect: app => disconnect.mutate(app),
    busyApp: busy ?? null,
    error: failed ? loadErrorMessage(failed) : null,
  }
}
