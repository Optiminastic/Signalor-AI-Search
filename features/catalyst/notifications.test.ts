import { describe, expect, it } from 'vitest'

import { timeAgo, unreadCount } from '@/features/catalyst/notifications'
import type { AppNotification } from '@/lib/api/notifications'

const item = (at: string): AppNotification => ({
  id: at,
  kind: 'analysis_complete',
  title: 't',
  detail: '',
  at,
  path: '',
})

describe('unreadCount', () => {
  const items = [item('2026-12-14T10:00:00Z'), item('2026-12-14T08:00:00Z')]

  it('counts everything before the bell was ever opened', () => {
    expect(unreadCount(items, null)).toBe(2)
  })

  it('counts only items newer than the last open', () => {
    expect(unreadCount(items, Date.parse('2026-12-14T09:00:00Z'))).toBe(1)
  })
})

describe('timeAgo', () => {
  const now = Date.parse('2026-12-14T12:00:00Z')

  it('reads minutes, hours and days', () => {
    expect(timeAgo('2026-12-14T11:59:30Z', now)).toBe('just now')
    expect(timeAgo('2026-12-14T11:55:00Z', now)).toBe('5m ago')
    expect(timeAgo('2026-12-14T09:00:00Z', now)).toBe('3h ago')
    expect(timeAgo('2026-12-12T12:00:00Z', now)).toBe('2d ago')
  })
})
