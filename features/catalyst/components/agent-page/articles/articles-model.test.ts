import { describe, expect, it } from 'vitest'

import {
  googleClicks,
  googleSplit,
  publishedByDay,
  stageSplit,
  toReview,
} from '@/features/catalyst/components/agent-page/articles/articles-model'
import { total } from '@/features/catalyst/components/agent-page/charts/chart-model'
import type { SatelliteTopic } from '@/features/catalyst/satellite-topics'
import type { AgentAction } from '@/lib/api/agent-mode-approvals'
import type { SatelliteArticle } from '@/lib/api/agent-mode-satellite'

const topic = (taskId: number, over: Partial<SatelliteTopic> = {}): SatelliteTopic =>
  ({ taskId, skipped: false, editable: false, ...over }) as SatelliteTopic
const draft = (taskId: number, state: string): AgentAction =>
  ({ state, task: { id: taskId } }) as unknown as AgentAction
const CHECK = {
  propertyFound: true,
  indexed: true,
  reason: '',
  position: 4,
  clicks: 3,
  impressions: 40,
  error: '',
}
const article = (taskId: number, over: Partial<SatelliteArticle> = {}): SatelliteArticle => ({
  taskId,
  topic: '',
  url: '',
  publishedAt: '2026-12-20T09:00:00Z',
  checkedAt: null,
  check: CHECK,
  flag: '',
  refreshQueued: false,
  ...over,
})

const DATA = {
  topics: [
    topic(1),
    topic(2),
    topic(3),
    topic(4),
    topic(5, { editable: true }),
    topic(6, { editable: true, skipped: true }),
  ],
  drafts: [draft(2, 'awaiting_approval'), draft(3, 'approved')],
  published: [article(1)],
}

describe('toReview', () => {
  it('keeps only drafts the owner has not decided on', () => {
    expect(toReview(DATA.drafts).map(d => d.task.id)).toEqual([2])
  })
})

describe('stageSplit', () => {
  it('places each topic by what is known about it, furthest along first', () => {
    expect(stageSplit(DATA).map(s => [s.key, s.count])).toEqual([
      ['published', 1],
      ['review', 1],
      ['approved', 1],
      ['writing', 1],
      ['planned', 1],
      ['skipped', 1],
    ])
  })

  it('lists every stage at 0 when no topic is planned', () => {
    const slices = stageSplit({ topics: [], drafts: [], published: [] })
    expect(slices).toHaveLength(6)
    expect(total(slices)).toBe(0)
  })

  it('keeps a skipped topic skipped even if an article of it is live', () => {
    const data = { topics: [topic(1, { skipped: true })], drafts: [], published: [article(1)] }
    expect(stageSplit(data).find(s => s.key === 'skipped')?.count).toBe(1)
  })
})

describe('googleSplit', () => {
  it('splits live articles by the last Google check', () => {
    const published = [
      article(1),
      article(2, { check: { ...CHECK, indexed: false } }),
      article(3, { check: null }),
      article(4, { check: { ...CHECK, error: 'quota' } }),
      article(5, { check: { ...CHECK, propertyFound: false } }),
    ]
    expect(googleSplit(published).map(s => [s.key, s.count])).toEqual([
      ['indexed', 1],
      ['not_indexed', 1],
      ['unchecked', 3],
    ])
  })
})

describe('googleClicks', () => {
  it('adds up clicks, counting an unchecked article as none', () => {
    expect(googleClicks([article(1), article(2), article(3, { check: null })])).toBe(6)
    expect(googleClicks([])).toBe(0)
  })
})

describe('publishedByDay', () => {
  it('counts articles on the day each went live, keeping quiet days', () => {
    const published = [article(1), article(2), article(3, { publishedAt: '2026-12-22T01:00:00Z' })]
    expect(publishedByDay(published, '2026-12-22', 3)).toEqual([
      { day: '2026-12-20', count: 2 },
      { day: '2026-12-21', count: 0 },
      { day: '2026-12-22', count: 1 },
    ])
  })
})
