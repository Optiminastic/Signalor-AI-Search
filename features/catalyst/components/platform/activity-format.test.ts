import { describe, expect, it } from 'vitest'

import type { ActivityEvent } from '@/lib/api/platformActivity'

import { eventText, shortEmail, timeAgo } from './activity-format'

const brand = { id: 1, name: 'Mahindra', slug: 'abc', owner_email: 'tech9@x.com' }
const at = '2026-12-15T10:00:00Z'
const now = Date.parse(at)

describe('activity feed wording', () => {
  it('puts the brand name in the sentence', () => {
    const e: ActivityEvent = { kind: 'analysis_failed', at, email: 'tech9@x.com', brand }
    expect(eventText(e)).toEqual({ before: '', brand: 'Mahindra', after: ' analysis failed' })
  })

  it('has no brand for a sign-up', () => {
    const e: ActivityEvent = { kind: 'signup', at, email: 'new@x.com', brand: null }
    expect(eventText(e).brand).toBe('')
  })

  it('says how long ago, in minutes, hours or days', () => {
    expect(timeAgo(at, now + 20_000)).toBe('just now')
    expect(timeAgo(at, now + 14 * 60_000)).toBe('14 min ago')
    expect(timeAgo(at, now + 3 * 3_600_000)).toBe('3 h ago')
    expect(timeAgo(at, now + 50 * 3_600_000)).toBe('2 d ago')
    expect(timeAgo('not a date', now)).toBe('')
  })

  it('shortens the owner email for the sidebar', () => {
    expect(shortEmail('tech9@optiminastic.com')).toBe('tech9@…')
  })
})
