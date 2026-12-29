'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

import {
  getCompetitorAudit,
  startCompetitorAudit,
  type CompetitorAudit,
} from '@/lib/api/competitor-analysis'

const MEASURING_POLL_MS = 8000

interface CompetitorAuditState {
  data: CompetitorAudit | undefined
  isLoading: boolean
  isError: boolean
  /** Why the check couldn't start (e.g. the monthly limit), in plain words. */
  startError: string | null
  start: () => void
  starting: boolean
}

/**
 * Both websites' saved checks. The first visit starts the competitor's (once per visit:
 * it costs paid lookups), then this asks again until it is done.
 */
export function useCompetitorAudit(slug: string, id: number): CompetitorAuditState {
  const client = useQueryClient()
  const key = ['catalyst', 'competitor-audit', slug, id]
  const query = useQuery({
    queryKey: key,
    queryFn: () => getCompetitorAudit(slug, id),
    refetchInterval: q => (q.state.data?.status === 'measuring' ? MEASURING_POLL_MS : false),
  })
  const { mutate, isPending, error } = useMutation({
    mutationFn: () => startCompetitorAudit(slug, id),
    onSuccess: data => client.setQueryData(key, data),
  })
  const asked = useRef(0)
  const status = query.data?.status
  useEffect(() => {
    if (status !== 'none' || asked.current === id) return
    asked.current = id
    mutate()
  }, [status, id, mutate])
  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    startError: error ? error.message : null,
    start: () => mutate(),
    starting: isPending,
  }
}
