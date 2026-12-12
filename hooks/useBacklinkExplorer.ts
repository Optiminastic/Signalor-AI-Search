'use client'

import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'

import {
  getBacklinkCompare,
  getExplorerPage,
  type BacklinkCompare,
  type ExplorerPage,
  type ExplorerParams,
  type ExplorerSection,
} from '@/lib/api/backlinkExplorer'
import { ApiError } from '@/lib/api/client'

// The server caches each answer for a day; keep it in the browser for an hour.
const STALE_MS = 60 * 60 * 1000

/** Paid upstream: a 4xx/5xx is not worth an automatic retry. */
const noRetry = (count: number, error: unknown): boolean =>
  !(error instanceof ApiError) && count < 1

/** One filtered page of an explorer section. */
export function useExplorerPage<S extends ExplorerSection>(
  slug: string | undefined,
  section: S,
  params: ExplorerParams,
): UseQueryResult<ExplorerPage<S>> {
  return useQuery<ExplorerPage<S>>({
    queryKey: ['catalyst', 'backlink-explore', slug ?? '', section, params],
    enabled: Boolean(slug),
    staleTime: STALE_MS,
    retry: noRetry,
    placeholderData: keepPreviousData,
    queryFn: () => getExplorerPage(slug as string, section, params),
  })
}

/** The brand against its tracked competitors, plus the link gap. */
export function useBacklinkCompare(slug: string | undefined): UseQueryResult<BacklinkCompare> {
  return useQuery<BacklinkCompare>({
    queryKey: ['catalyst', 'backlink-compare', slug ?? ''],
    enabled: Boolean(slug),
    staleTime: STALE_MS,
    retry: noRetry,
    queryFn: () => getBacklinkCompare(slug as string, []),
  })
}

/** Plain-language message for a failed backlink request. */
export function explorerErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const code = (error.data as { code?: string } | undefined)?.code
    if (code === 'not_configured') return 'Backlink data isn’t connected yet.'
    if (code === 'bad_query') return 'That filter isn’t supported.'
    if (code === 'not_found') return 'That domain isn’t one of your tracked brands.'
  }
  return 'Backlink data is unavailable right now. Try again later.'
}
