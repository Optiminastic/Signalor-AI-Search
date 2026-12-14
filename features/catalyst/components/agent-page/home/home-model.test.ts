import { describe, expect, it } from 'vitest'

import {
  dayWord,
  needsYou,
  openFixes,
  upcoming,
} from '@/features/catalyst/components/agent-page/home/home-model'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

function task(id: number, overrides: Partial<CalendarTask> = {}): CalendarTask {
  return {
    id,
    title: `Task ${String(id)}`,
    status: 'planned',
    channel: 'owned_content',
    tactic: 'answer_content',
    target: '',
    targetUrl: '',
    rationale: '',
    scheduledFor: '2026-12-15',
    week: 1,
    working: false,
    ...overrides,
  }
}

describe('needsYou', () => {
  it('lists only what has a count, most important first, with words that fit the count', () => {
    const items = needsYou({
      draftsToReview: 1,
      sitesMissingContact: 0,
      websiteFixes: 3,
      toolsConnected: 2,
    })
    expect(items.map(i => [i.key, i.count, i.title])).toEqual([
      ['drafts', 1, 'Draft to review'],
      ['fixes', 3, 'Website fixes'],
    ])
  })

  it('asks to connect tools when none are connected', () => {
    const items = needsYou({
      draftsToReview: 0,
      sitesMissingContact: 0,
      websiteFixes: 0,
      toolsConnected: 0,
    })
    expect(items.map(i => i.key)).toEqual(['connect'])
  })

  it('counts only open website fixes', () => {
    const tasks = [
      task(1, { channel: 'owner_todo' }),
      task(2, { channel: 'owner_todo', status: 'done' }),
      task(3),
    ]
    expect(openFixes(tasks)).toBe(1)
  })
})

describe('upcoming', () => {
  it('puts what the agent is working on first, then the next dated tasks', () => {
    const tasks = [
      task(1, { scheduledFor: '2026-12-20' }),
      task(2, { scheduledFor: '2026-12-10' }), // past and not started: not "coming up"
      task(3, { scheduledFor: '2026-12-16' }),
      task(4, { scheduledFor: '2026-12-10', working: true }),
      task(5, { scheduledFor: '2026-12-17', status: 'done' }),
    ]
    expect(upcoming(tasks, '2026-12-14', 3).map(t => t.id)).toEqual([4, 3, 1])
  })

  it('names days plainly', () => {
    expect(dayWord('2026-12-14', '2026-12-14')).toBe('Today')
    expect(dayWord('2026-12-15', '2026-12-14')).toBe('Tomorrow')
    expect(dayWord('2026-12-18', '2026-12-14')).toBe('Fri 18 Dec')
  })
})
