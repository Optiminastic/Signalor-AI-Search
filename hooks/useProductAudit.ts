'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { SAMPLE_GOOGLE_SHOPPING } from '@/features/catalyst/signals/google-shopping-sample'
import { SAMPLE_PRODUCT_AUDIT } from '@/features/catalyst/signals/product-audit-sample'
import { useActiveProject } from '@/hooks/useActiveProject'
import { ApiError } from '@/lib/api/client'
import { startGoogleShopping, type GoogleShopping } from '@/lib/api/google-shopping'
import {
  getProductAudit,
  startProductAudit,
  type ProductAudit,
  type ProductsResponse,
} from '@/lib/api/product-audit'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'
const AUDIT_POLL_MS = 4000
const GOOGLE_POLL_MS = 15000
const NOOP = (): void => undefined
const NO_GOOGLE: GoogleShopping = { configured: false, check: null }

export interface ProductAuditState {
  audit: ProductAudit | null
  google: GoogleShopping
  isLoading: boolean
  isError: boolean
  running: boolean
  start: () => void
  startError: string | null
  googleRunning: boolean
  startGoogle: () => void
  googleError: string | null
}

const auditRunning = (d: ProductsResponse | undefined): boolean =>
  d?.audit?.status === 'queued' || d?.audit?.status === 'running'
const googleRunning = (d: ProductsResponse | undefined): boolean =>
  d?.google_shopping.check?.status === 'running'

function pollEvery(d: ProductsResponse | undefined): number | false {
  if (auditRunning(d)) return AUDIT_POLL_MS
  return googleRunning(d) ? GOOGLE_POLL_MS : false
}

function reason(error: unknown, fallback: string): string | null {
  if (!error) return null
  return error instanceof ApiError ? error.message : fallback
}

const DEMO_STATE: ProductAuditState = {
  audit: SAMPLE_PRODUCT_AUDIT,
  google: SAMPLE_GOOGLE_SHOPPING,
  isLoading: false,
  isError: false,
  running: false,
  start: NOOP,
  startError: null,
  googleRunning: false,
  startGoogle: NOOP,
  googleError: null,
}

/** Shopping > Product pages: the latest audit and Google Shopping check (polled while running). */
export function useProductAudit(): ProductAuditState {
  const { slug } = useActiveProject()
  const qc = useQueryClient()
  const key = ['catalyst', 'product-audit', slug ?? '']
  const query = useQuery({
    queryKey: key,
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getProductAudit(slug as string),
    refetchInterval: q => pollEvery(q.state.data),
  })
  const invalidate = (): Promise<void> => qc.invalidateQueries({ queryKey: key })
  const start = useMutation({
    mutationFn: () => startProductAudit(slug as string),
    onSuccess: invalidate,
  })
  const google = useMutation({
    mutationFn: () => startGoogleShopping(slug as string),
    onSuccess: invalidate,
  })
  if (DEMO) return DEMO_STATE
  return {
    audit: query.data?.audit ?? null,
    google: query.data?.google_shopping ?? NO_GOOGLE,
    isLoading: query.isLoading,
    isError: query.isError,
    running: start.isPending || auditRunning(query.data),
    start: () => start.mutate(),
    startError: start.error ? 'Couldn’t start the audit. One may already be running.' : null,
    googleRunning: google.isPending || googleRunning(query.data),
    startGoogle: () => google.mutate(),
    googleError: reason(google.error, 'Couldn’t start the Google Shopping check.'),
  }
}
