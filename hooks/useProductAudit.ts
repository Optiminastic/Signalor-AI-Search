'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { SAMPLE_PRODUCT_AUDIT } from '@/features/catalyst/signals/product-audit-sample'
import { useActiveProject } from '@/hooks/useActiveProject'
import { getProductAudit, startProductAudit, type ProductAudit } from '@/lib/api/product-audit'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'
const RUNNING_POLL_MS = 4000

export interface ProductAuditState {
  audit: ProductAudit | null
  isLoading: boolean
  isError: boolean
  running: boolean
  start: () => void
  startError: string | null
}

const isRunning = (a: ProductAudit | null | undefined): boolean =>
  a?.status === 'queued' || a?.status === 'running'

/** Shopping > Product pages: the latest audit (polled while it runs) and starting a new one. */
export function useProductAudit(): ProductAuditState {
  const { slug } = useActiveProject()
  const qc = useQueryClient()
  const key = ['catalyst', 'product-audit', slug ?? '']
  const query = useQuery({
    queryKey: key,
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getProductAudit(slug as string),
    refetchInterval: q => (isRunning(q.state.data) ? RUNNING_POLL_MS : false),
  })
  const start = useMutation({
    mutationFn: () => startProductAudit(slug as string),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  })
  if (DEMO) {
    return {
      audit: SAMPLE_PRODUCT_AUDIT,
      isLoading: false,
      isError: false,
      running: false,
      start: () => undefined,
      startError: null,
    }
  }
  return {
    audit: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    running: start.isPending || isRunning(query.data),
    start: () => start.mutate(),
    startError: start.error ? 'Couldn’t start the audit. One may already be running.' : null,
  }
}
