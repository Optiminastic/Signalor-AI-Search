import { describe, expect, it } from 'vitest'

import {
  dayWord,
  taskSubline,
  groupByDay,
  splitTitle,
  timeAgo,
  needsYou,
  openFixes,
  outcomeCounts,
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

describe('splitTitle', () => {
  it('splits a lead from the subject, and keeps a plain title whole', () => {
    expect(splitTitle('Article on site.com: How do AI tools rank')).toEqual({
      lead: 'Article on site.com',
      subject: 'How do AI tools rank',
    })
    expect(splitTitle('Publish an answer-first page on: GEO for agencies').lead).toBe(
      'Publish an answer-first page',
    )
    expect(splitTitle('Add 3 pages to your sitemap')).toEqual({
      lead: '',
      subject: 'Add 3 pages to your sitemap',
    })
  })
})

describe('groupByDay', () => {
  it('puts working tasks under Now, then one heading per day', () => {
    const groups = groupByDay(
      [
        task(1, { working: true }),
        task(2, { scheduledFor: '2026-12-15' }),
        task(3, { scheduledFor: '2026-12-15' }),
        task(4, { scheduledFor: '2026-12-18' }),
      ],
      '2026-12-14',
    )
    expect(groups.map(g => [g.label, g.tasks.map(t => t.id)])).toEqual([
      ['Now', [1]],
      ['Tomorrow', [2, 3]],
      ['Fri 18 Dec', [4]],
    ])
  })
})

describe('timeAgo', () => {
  const now = Date.parse('2026-12-14T12:00:00Z')
  it('reads like a person would say it', () => {
    expect(timeAgo('2026-12-14T11:59:30Z', now)).toBe('Just now')
    expect(timeAgo('2026-12-14T11:48:00Z', now)).toBe('12m ago')
    expect(timeAgo('2026-12-14T06:00:00Z', now)).toBe('6h ago')
    expect(timeAgo('2026-12-13T06:00:00Z', now)).toBe('Yesterday')
    expect(timeAgo('2026-12-10T12:00:00Z', now)).toBe('4d ago')
    expect(timeAgo('2026-11-30T12:00:00Z', now)).toBe('30 Nov')
    expect(timeAgo('not a date', now)).toBe('')
  })
})

describe('taskSubline', () => {
  it('prefers the lead, and never repeats the type chip', () => {
    expect(taskSubline('Post on LinkedIn', 'Social post', 'Social media')).toBe('Post on LinkedIn')
    expect(taskSubline('', 'Satellite article', 'Content')).toBe('Satellite article')
    expect(taskSubline('', 'Outreach', 'Outreach')).toBe('')
    expect(taskSubline('', 'Website fix', 'Website fixes')).toBe('')
  })
})

describe('outcomeCounts', () => {
  const entry = (createdAt: string, outcome: string): { createdAt: string; outcome: string } => ({
    createdAt,
    outcome,
  })

  it('counts recent actions by how they went and leaves older ones out', () => {
    const entries = [
      entry('2026-12-25T09:00:00Z', 'succeeded'),
      entry('2026-12-24T09:00:00Z', 'failed'),
      entry('2026-12-24T10:00:00Z', 'blocked'),
      entry('2026-12-23T09:00:00Z', 'simulated'),
      entry('2026-12-01T09:00:00Z', 'succeeded'),
    ]
    expect(outcomeCounts(entries, '2026-12-23')).toEqual({ all: 4, succeeded: 1, troubled: 2 })
    expect(outcomeCounts([], '2026-12-23')).toEqual({ all: 0, succeeded: 0, troubled: 0 })
  })
})
