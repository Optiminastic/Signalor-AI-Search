import { describe, expect, it } from 'vitest'

import { pageEditSchema } from '@/lib/api/page-enhancer'

import { canApply, latestEdit, liveNote } from './edit-labels'

const edit = (over: Record<string, unknown>) =>
  pageEditSchema.parse({
    id: 1,
    suggestion_id: 0,
    original_text: 'a',
    new_text: 'b',
    status: 'applied',
    created_at: '2026-12-16T10:00:00Z',
    ...over,
  })

describe('edit labels', () => {
  it('picks the newest edit for a suggestion', () => {
    const edits = [
      edit({ id: 1, created_at: '2026-12-16T10:00:00Z' }),
      edit({ id: 2, created_at: '2026-12-16T11:00:00Z' }),
      edit({ id: 3, suggestion_id: 1, created_at: '2026-12-16T12:00:00Z' }),
    ]
    expect(latestEdit(edits, 0)?.id).toBe(2)
    expect(latestEdit(edits, 5)).toBeUndefined()
  })

  it('allows a new apply only when nothing is on the page or under way', () => {
    expect(canApply(undefined)).toBe(true)
    expect(canApply(edit({ status: 'failed' }))).toBe(true)
    expect(canApply(edit({ status: 'undone' }))).toBe(true)
    expect(canApply(edit({ status: 'applied' }))).toBe(false)
    expect(canApply(edit({ status: 'unknown' }))).toBe(false)
  })

  it('explains what the live page shows', () => {
    expect(liveNote(edit({ live_ok: true }))).toBe('Seen on the live page.')
    expect(liveNote(edit({ live_ok: false }))).toContain('few minutes')
    expect(liveNote(edit({ status: 'failed' }))).toBe('')
  })
})
