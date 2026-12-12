'use client'

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'

import {
  addCompareDomain,
  getBacklinkCompare,
  removeCompareDomain,
  type ExplorerDomain,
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

/** The brand against the chosen competitors (the first four when none is chosen). */
export function useBacklinkCompare(
  slug: string | undefined,
  domains: string[],
): UseQueryResult<BacklinkCompare> {
  return useQuery<BacklinkCompare>({
    queryKey: ['catalyst', 'backlink-compare', slug ?? '', domains],
    enabled: Boolean(slug),
    staleTime: STALE_MS,
    retry: noRetry,
    placeholderData: keepPreviousData,
    queryFn: () => getBacklinkCompare(slug as string, domains),
  })
}

/** Add or remove the brand's own comparison domains; refreshes every backlink view. */
export function useCompareDomains(slug: string | undefined): {
  add: UseMutationResult<string, unknown, string>
  remove: UseMutationResult<ExplorerDomain[], unknown, string>
} {
  const qc = useQueryClient()
  const refresh = (): void => {
    void qc.invalidateQueries({ queryKey: ['catalyst', 'backlink-compare', slug ?? ''] })
    void qc.invalidateQueries({ queryKey: ['catalyst', 'backlink-explore', slug ?? ''] })
  }
  const add = useMutation<string, unknown, string>({
    mutationFn: domain => addCompareDomain(slug as string, domain),
    onSuccess: refresh,
  })
  const remove = useMutation<ExplorerDomain[], unknown, string>({
    mutationFn: domain => removeCompareDomain(slug as string, domain),
    onSuccess: refresh,
  })
  return { add, remove }
}

/** The server's reason a domain could not be added, in plain words. */
export function compareDomainError(error: unknown): string {
  if (error instanceof ApiError) {
    const detail = (error.data as { detail?: string } | undefined)?.detail
    if (detail) return detail
  }
  return 'Couldn’t save that domain. Try again.'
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
