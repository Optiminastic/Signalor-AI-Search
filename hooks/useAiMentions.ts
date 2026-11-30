'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { SAMPLE_AI_MENTIONS } from '@/features/catalyst/signals/ai-mentions-sample'
import { useActiveProject } from '@/hooks/useActiveProject'
import {
  getAiMentions,
  refreshAiMentions,
  setAiMentionsMarket,
  type AiMentions,
} from '@/lib/api/ai-mentions'
import { ApiError } from '@/lib/api/client'
import { addPrompt } from '@/lib/api/prompts'
import { env } from '@/lib/env'

const DEMO = env.NEXT_PUBLIC_OVERVIEW_DEMO === 'true'
const RUNNING_POLL_MS = 5000
const NOOP = (): void => undefined

export interface AiMentionsState {
  data: AiMentions | null
  isLoading: boolean
  isError: boolean
  running: boolean
  refresh: () => void
  refreshError: string | null
  setMarket: (code: string) => void
  track: (question: string) => void
  tracked: string | null
}

const isRunning = (d: AiMentions | undefined): boolean => d?.last_attempt?.status === 'running'

function message(error: unknown): string | null {
  if (!error) return null
  return error instanceof ApiError ? error.message : 'Couldn’t start the refresh. Try again later.'
}

const DEMO_STATE: AiMentionsState = {
  data: SAMPLE_AI_MENTIONS,
  isLoading: false,
  isError: false,
  running: false,
  refresh: NOOP,
  refreshError: null,
  setMarket: NOOP,
  track: NOOP,
  tracked: null,
}

/** Signals > AI mentions: the latest snapshot (polled while a refresh runs), refresh, market and tracking. */
export function useAiMentions(): AiMentionsState {
  const { slug } = useActiveProject()
  const qc = useQueryClient()
  const key = ['catalyst', 'ai-mentions', slug ?? '']
  const query = useQuery({
    queryKey: key,
    enabled: !DEMO && Boolean(slug),
    queryFn: () => getAiMentions(slug as string),
    refetchInterval: q => (isRunning(q.state.data) ? RUNNING_POLL_MS : false),
  })
  const invalidate = (): Promise<void> => qc.invalidateQueries({ queryKey: key })
  const refresh = useMutation({
    mutationFn: () => refreshAiMentions(slug as string),
    onSuccess: invalidate,
  })
  const market = useMutation({
    mutationFn: (code: string) => setAiMentionsMarket(slug as string, code),
    onSuccess: invalidate,
  })
  const track = useMutation({ mutationFn: (text: string) => addPrompt(slug as string, text) })
  if (DEMO) return DEMO_STATE
  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    running: refresh.isPending || isRunning(query.data),
    refresh: () => refresh.mutate(),
    refreshError: message(refresh.error),
    setMarket: code => market.mutate(code),
    track: text => track.mutate(text),
    tracked: track.isSuccess ? (track.variables ?? null) : null,
  }
}
