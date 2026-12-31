'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

import { needsCheck } from '@/features/catalyst/signals/keyword-view-model'
import { useActiveProject } from '@/hooks/useActiveProject'
import { ApiError } from '@/lib/api/client'
import {
  addKeyword,
  getKeywords,
  refreshKeywords,
  removeKeyword,
  type Keywords,
} from '@/lib/api/keywords'

export interface KeywordRanksState {
  data: Keywords | null
  isLoading: boolean
  isError: boolean
  checking: boolean
  error: string | null
  add: (keyword: string) => void
  remove: (keyword: string) => void
  refresh: () => void
}

function message(error: unknown): string | null {
  if (!error) return null
  return error instanceof ApiError ? error.message : 'Something went wrong. Try again.'
}

/** Signals > Keywords: the brand's tracked keywords, re-checked on open when any is stale. */
export function useKeywordRanks(): KeywordRanksState {
  const { slug } = useActiveProject()
  const qc = useQueryClient()
  const key = ['catalyst', 'keywords', slug ?? '']
  const query = useQuery({
    queryKey: key,
    enabled: Boolean(slug),
    queryFn: () => getKeywords(slug as string),
  })
  const save = (next: Keywords): void => {
    qc.setQueryData(key, next)
  }
  const add = useMutation({
    mutationFn: (keyword: string) => addKeyword(slug as string, keyword),
    onSuccess: save,
  })
  const remove = useMutation({
    mutationFn: (keyword: string) => removeKeyword(slug as string, keyword),
    onSuccess: save,
  })
  const refresh = useMutation({
    mutationFn: () => refreshKeywords(slug as string),
    onSuccess: save,
  })
  const asked = useRef(false)
  const stale = query.data ? needsCheck(query.data.keywords, new Date()) : false
  useEffect(() => {
    if (!stale || asked.current) return
    asked.current = true
    refresh.mutate()
  }, [stale, refresh])
  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    checking: refresh.isPending,
    error: message(add.error ?? remove.error ?? refresh.error),
    add: keyword => add.mutate(keyword),
    remove: keyword => remove.mutate(keyword),
    refresh: () => refresh.mutate(),
  }
}
