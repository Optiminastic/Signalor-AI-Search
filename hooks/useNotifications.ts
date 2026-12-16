'use client'

import { useQuery } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'

import { unreadCount } from '@/features/catalyst/notifications'
import { getNotifications, type AppNotification } from '@/lib/api/notifications'

/** When the bell was last opened (ms since epoch), kept per browser. */
export const NOTIFICATIONS_SEEN_KEY = 'signalor.notifications.seen'
const POLL_MS = 60_000

interface NotificationsState {
  items: AppNotification[]
  unread: number
  isLoading: boolean
  isError: boolean
  markSeen: () => void
}

function readSeen(): number | null {
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_SEEN_KEY)
    const value = raw === null ? NaN : Number(raw)
    return Number.isFinite(value) ? value : null
  } catch {
    return null
  }
}

/** The bell's feed, refreshed every minute, with unread counted from the last open. */
export function useNotifications(): NotificationsState {
  const query = useQuery({
    queryKey: ['catalyst', 'notifications'],
    queryFn: getNotifications,
    refetchInterval: POLL_MS,
    staleTime: POLL_MS / 2,
  })
  // undefined until read from storage, so the dot does not flash on load.
  const [seenAt, setSeenAt] = useState<number | null | undefined>(undefined)
  useEffect(() => setSeenAt(readSeen()), [])

  const markSeen = useCallback(() => {
    const now = Date.now()
    setSeenAt(now)
    try {
      window.localStorage.setItem(NOTIFICATIONS_SEEN_KEY, String(now))
    } catch {
      // storage unavailable (private mode): unread resets on reload, nothing else breaks
    }
  }, [])

  const items = query.data ?? []
  return {
    items,
    unread: seenAt === undefined ? 0 : unreadCount(items, seenAt),
    isLoading: query.isLoading,
    isError: query.isError,
    markSeen,
  }
}
