import { describe, expect, it } from 'vitest'

import type { PlanCalendar } from '@/lib/api/agent-mode-calendar'
import { calendarItemSchema } from '@/lib/api/content-calendar'

import { articleTask, articleTaskId, spreadTimes, withArticles } from './article-events'

const item = (over: Record<string, unknown>) =>
  calendarItemSchema.parse({ key: 'k', kind: 'planned', day: '2026-12-20', draft_id: 4, ...over })

describe('article events', () => {
  it('gives sends and planned days distinct negative ids', () => {
    expect(articleTaskId(item({}))).toBe(-9)
    expect(
      articleTaskId(item({ kind: 'scheduled', publication_id: 3, at: '2026-12-20T09:00:00Z' })),
    ).toBe(-6)
  })

  it('labels each kind', () => {
    expect(articleTask(item({ status: 'queued' })).status).toBe('article_planned')
    expect(articleTask(item({ status: 'generating' })).working).toBe(true)
    expect(
      articleTask(item({ kind: 'published', publication_id: 1, at: '2026-12-20T09:00:00Z' }))
        .status,
    ).toBe('article_published')
  })

  it('adds articles to the plan and widens its range', () => {
    const plan: PlanCalendar = { startsOn: '2026-12-01', endsOn: '2026-12-31', tasks: [] }
    const merged = withArticles(plan, [item({ day: '2027-02-10' })], '2026-12-17')
    expect(merged?.endsOn).toBe('2027-02-10')
    expect(merged?.startsOn).toBe('2026-12-01')
    expect(merged?.tasks).toHaveLength(1)
  })

  it('shows the current month for articles alone, and nothing when there is nothing', () => {
    expect(withArticles(null, [], '2026-12-17')).toBeNull()
    const only = withArticles(null, [item({})], '2026-12-17')
    expect([only?.startsOn, only?.endsOn]).toEqual(['2026-12-01', '2026-12-31'])
  })

  it('spreads scheduled articles a set number of days apart', () => {
    const times = spreadTimes(3, { firstDay: '2026-12-20', time: '09:30' }, 2).map(t => new Date(t))
    expect(times.map(t => t.getDate())).toEqual([20, 22, 24])
    expect(times.every(t => t.getHours() === 9 && t.getMinutes() === 30)).toBe(true)
  })
})
