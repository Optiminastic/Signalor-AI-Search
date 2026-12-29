'use client'

import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'

import {
  getCompetitorCompare,
  getCompetitorSources,
  getCompetitorSummary,
  type CompareFilter,
  type CompetitorCompare,
  type CompetitorSources,
  type CompetitorSummary,
} from '@/lib/api/competitor-analysis'

/** Every tracked competitor beside the brand, over the last `days`. */
export function useCompetitorSummary(
  slug: string | undefined,
  days: number,
): UseQueryResult<CompetitorSummary> {
  return useQuery({
    queryKey: ['catalyst', 'competitor-summary', slug ?? '', days],
    enabled: Boolean(slug),
    queryFn: () => getCompetitorSummary(slug as string, days),
  })
}

/** The brand against one competitor. Keeps the old numbers on screen while a filter loads. */
export function useCompetitorCompare(
  slug: string | undefined,
  id: number,
  filter: CompareFilter,
): UseQueryResult<CompetitorCompare> {
  return useQuery({
    queryKey: ['catalyst', 'competitor-compare', slug ?? '', id, filter.days, filter.engine],
    enabled: Boolean(slug) && Number.isFinite(id),
    queryFn: () => getCompetitorCompare(slug as string, id, filter),
    placeholderData: keepPreviousData,
  })
}

/** Pages on other sites that AI cited and that name the brand or this competitor. */
export function useCompetitorSources(slug: string, id: number): UseQueryResult<CompetitorSources> {
  return useQuery({
    queryKey: ['catalyst', 'competitor-sources', slug, id],
    queryFn: () => getCompetitorSources(slug, id),
  })
}
