'use client'

import { useQuery } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { useIntegrations } from '@/hooks/useIntegrations'
import { getGAData, type GAData } from '@/lib/api/integrations'
import { useSession } from '@/lib/auth-client'

const SYNC_POLL_MS = 15000

interface UseGaDataResult {
  data: GAData | null
  isLoading: boolean
  /** True when GA has synced but the selected property has zero traffic. */
  isEmpty: boolean
  /** The GA integration is connected for this account. */
  connected: boolean
  /** Connected, but the first (or a re-)sync hasn't landed data yet. */
  syncing: boolean
}

function isSettled(data: GAData | null | undefined): boolean {
  return Boolean(data && data.sync_status !== 'pending' && data.sync_status !== 'syncing')
}

/** GA4 data for the selected brand's property. `days` omitted → cached
 *  snapshot; set → a live fetch for that window. No data while the brand has no
 *  Google Analytics connected, so a card never shows another brand's traffic. */
export function useGaData(days?: number): UseGaDataResult {
  const { data: session } = useSession()
  const email = session?.user?.email ?? undefined
  const { activeOrg } = useActiveProject()
  const orgId = activeOrg?.id
  const { connected } = useIntegrations()
  const gaConnected = connected.has('google-analytics')

  const query = useQuery({
    queryKey: ['catalyst', 'ga-data', email ?? '', orgId ?? 0, days ?? 0],
    enabled: Boolean(email && orgId && gaConnected),
    queryFn: () => getGAData(email as string, { days, orgId }),
    // While connected but unsynced (the first sync runs in the background),
    // keep polling so dashboards fill in without a manual refresh.
    refetchInterval: q =>
      gaConnected && !isSettled(q.state.data as GAData | null | undefined) ? SYNC_POLL_MS : false,
  })

  const data = gaConnected ? (query.data ?? null) : null
  return {
    data,
    isLoading: query.isLoading,
    isEmpty: data !== null && isSettled(data) && data.sessions === 0,
    connected: gaConnected,
    syncing: gaConnected && !query.isLoading && !isSettled(data),
  }
}
