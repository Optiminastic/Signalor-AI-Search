'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  applySuggestion,
  checkEdit,
  getBrandPages,
  getEnhancement,
  getEnhancements,
  startEnhancement,
  undoEdit,
  type ApplyRequest,
  type BrandPage,
  type Enhancement,
  type EnhancementSummary,
  type PageEdit,
} from '@/lib/api/page-enhancer'

const KEY = ['catalyst', 'content-studio', 'enhancer'] as const
const POLL_MS = 3000
const BUSY = new Set(['working', 'queued', 'applying', 'undoing'])

function useRefresh(): () => void {
  const client = useQueryClient()
  return () => void client.invalidateQueries({ queryKey: KEY })
}

export function useBrandPages(slug: string | null) {
  return useQuery<BrandPage[]>({
    queryKey: [...KEY, 'pages', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getBrandPages(slug as string),
    staleTime: 5 * 60_000,
  })
}

export function useEnhancements(slug: string | null) {
  return useQuery<EnhancementSummary[]>({
    queryKey: [...KEY, 'list', slug ?? ''],
    enabled: Boolean(slug),
    queryFn: () => getEnhancements(slug as string),
    refetchInterval: q => (q.state.data?.some(e => BUSY.has(e.status)) ? POLL_MS : false),
  })
}

export function useEnhancement(slug: string | null, id: number) {
  return useQuery<Enhancement>({
    queryKey: [...KEY, 'detail', slug ?? '', id],
    enabled: Boolean(slug),
    queryFn: () => getEnhancement(slug as string, id),
    refetchInterval: q => {
      const d = q.state.data
      return d && (BUSY.has(d.status) || d.edits.some(e => BUSY.has(e.status))) ? POLL_MS : false
    },
  })
}

export function useStartEnhancement(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<Enhancement, unknown, string>({
    mutationFn: url => startEnhancement(slug as string, url),
    onSuccess: refresh,
  })
}

export function useApplySuggestion(slug: string | null, enhancementId: number) {
  const refresh = useRefresh()
  return useMutation<PageEdit, unknown, ApplyRequest>({
    mutationFn: body => applySuggestion(slug as string, enhancementId, body),
    onSuccess: refresh,
  })
}

export function useUndoEdit(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<PageEdit, unknown, number>({
    mutationFn: id => undoEdit(slug as string, id),
    onSuccess: refresh,
  })
}

export function useCheckEdit(slug: string | null) {
  const refresh = useRefresh()
  return useMutation<PageEdit, unknown, number>({
    mutationFn: id => checkEdit(slug as string, id),
    onSuccess: refresh,
  })
}
