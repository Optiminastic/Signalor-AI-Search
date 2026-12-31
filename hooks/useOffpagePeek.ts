'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

import { getFirstWins, startFirstWins, type FirstWins } from '@/lib/api/prompts'

/** How often the card checks again while the engines are still answering. */
const POLL_MS = 4000

interface UseOffpagePeekResult {
  data: FirstWins | undefined
  isLoading: boolean
  isError: boolean
  start: () => void
  isStarting: boolean
}

/** The free off-page peek for the active brand: its state, polled while running, and a way to start it. */
export function useOffpagePeek(slug: string | undefined): UseOffpagePeekResult {
  const client = useQueryClient()
  const key = ['catalyst', 'first-wins', slug ?? '']
  const query = useQuery({
    queryKey: key,
    enabled: Boolean(slug),
    queryFn: async (): Promise<FirstWins> => getFirstWins(slug as string),
    refetchInterval: q => (q.state.data?.status === 'running' ? POLL_MS : false),
  })
  const status = query.data?.status
  const before = useRef(status)
  useEffect(() => {
    // The engines just finished: their answers change the citation gaps list, so read it again.
    if (before.current === 'running' && status !== 'running') {
      void client.invalidateQueries({ queryKey: ['catalyst', 'citation-gaps'] })
    }
    before.current = status
  }, [client, status])
  const mutation = useMutation({
    mutationFn: async (): Promise<FirstWins> => startFirstWins(slug as string),
    onSuccess: next => {
      client.setQueryData(key, next)
    },
  })
  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    start: () => {
      if (slug) mutation.mutate()
    },
    isStarting: mutation.isPending,
  }
}
