'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { toIso, toUtc, DAY_MS } from '@/features/catalyst/calendar/calendar-model'
import {
  getArticleCalendar,
  scheduleArticles,
  type ArticleCalendarItem,
  type ScheduleItem,
  type ScheduleResult,
} from '@/lib/api/content-calendar'
import type { Platform } from '@/lib/api/content-studio'

const KEY = ['catalyst', 'content-studio'] as const
const BACK_DAYS = 62
const RANGE_DAYS = 190
const POLL_MS = 5000

/** Two months back to about four months ahead of today: what the Calendar can show. */
export function calendarWindow(today: string): { start: string; days: number } {
  return { start: toIso(toUtc(today) - BACK_DAYS * DAY_MS), days: RANGE_DAYS }
}

export function useArticleCalendar(slug: string | null, today: string) {
  const range = calendarWindow(today)
  return useQuery<ArticleCalendarItem[]>({
    queryKey: [...KEY, 'calendar', slug ?? '', range.start],
    enabled: Boolean(slug),
    queryFn: () => getArticleCalendar(slug as string, range),
    refetchInterval: q =>
      q.state.data?.some(
        i => i.status === 'generating' || i.status === 'queued' || i.status === 'sending',
      )
        ? POLL_MS
        : false,
  })
}

export function useScheduleArticles(slug: string | null) {
  const client = useQueryClient()
  return useMutation<ScheduleResult[], unknown, { platform: Platform; items: ScheduleItem[] }>({
    mutationFn: body => scheduleArticles(slug as string, body),
    onSuccess: () => void client.invalidateQueries({ queryKey: KEY }),
  })
}
