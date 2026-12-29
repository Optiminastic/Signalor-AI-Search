'use client'

import { useQuery } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { useIntegrations } from '@/hooks/useIntegrations'
import { getGAAiPages, type GAAiPages } from '@/lib/api/integrations'
import { useSession } from '@/lib/auth-client'

/** Days of GA4 traffic the AI-cited pages cover. */
export const AI_PAGES_DAYS = 30

interface UseGaAiPagesResult {
  data: GAAiPages | null
  isLoading: boolean
  isError: boolean
  /** Google Analytics is connected for the selected brand. */
  connected: boolean
}

/** Pages AI assistants sent visitors to, from the selected brand's own GA4 property. */
export function useGaAiPages(): UseGaAiPagesResult {
  const { data: session } = useSession()
  const email = session?.user?.email ?? undefined
  const { activeOrg } = useActiveProject()
  const orgId = activeOrg?.id
  const { connected } = useIntegrations()
  const gaConnected = connected.has('google-analytics')

  const query = useQuery({
    queryKey: ['catalyst', 'ga-ai-pages', email ?? '', orgId ?? 0, AI_PAGES_DAYS],
    enabled: Boolean(email && orgId && gaConnected),
    queryFn: () => getGAAiPages(email as string, { days: AI_PAGES_DAYS, orgId }),
  })

  return {
    data: gaConnected ? (query.data ?? null) : null,
    isLoading: gaConnected && query.isLoading,
    isError: gaConnected && query.isError,
    connected: gaConnected,
  }
}
