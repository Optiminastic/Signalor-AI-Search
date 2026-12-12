'use client'

import { useQuery } from '@tanstack/react-query'

import {
  getBacklinkProfile,
  getBacklinkTable,
  type BacklinkProfile,
  type ProfileTable,
  type ProfileTableKind,
} from '@/lib/api/backlinkProfile'
import { ApiError } from '@/lib/api/client'

// The server caches each answer for a day; keep it in the browser for an hour.
const STALE_MS = 60 * 60 * 1000

/** Paid upstream: a 4xx/5xx is not worth an automatic retry. */
const noRetry = (count: number, error: unknown): boolean =>
  !(error instanceof ApiError) && count < 1

/** Headline numbers and 12 months of history for the brand (domain unset) or a competitor. */
export function useBacklinkProfile(slug: string | undefined, domain: string | undefined) {
  return useQuery<BacklinkProfile>({
    queryKey: ['catalyst', 'backlink-profile', slug ?? '', domain ?? ''],
    enabled: Boolean(slug),
    staleTime: STALE_MS,
    retry: noRetry,
    queryFn: () => getBacklinkProfile(slug as string, domain),
  })
}

/** One of the Profile tables, fetched only when its tab is open. */
export function useBacklinkTable(
  slug: string | undefined,
  domain: string | undefined,
  kind: ProfileTableKind,
) {
  return useQuery<ProfileTable>({
    queryKey: ['catalyst', 'backlink-profile-table', slug ?? '', domain ?? '', kind],
    enabled: Boolean(slug && domain),
    staleTime: STALE_MS,
    retry: noRetry,
    queryFn: () => getBacklinkTable(slug as string, domain as string, kind),
  })
}

/** "not_configured" when DataForSEO is not set up, "error" for anything else. */
export function profileErrorKind(error: unknown): 'not_configured' | 'error' {
  if (error instanceof ApiError && error.status === 503) {
    const code = (error.data as { code?: string } | undefined)?.code
    if (code === 'not_configured') return 'not_configured'
  }
  return 'error'
}
