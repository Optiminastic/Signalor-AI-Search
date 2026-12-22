import { describe, expect, it } from 'vitest'

import { outcomeParts } from '@/features/catalyst/signals/action-outcome'
import { SAMPLE_ACTIONS } from '@/features/catalyst/signals/signals-sample'
import type { SignalAction } from '@/features/catalyst/signals/signals-types'

const base = SAMPLE_ACTIONS[0] as SignalAction
const stages = (
  reached: Partial<Record<'live' | 'crawled' | 'indexed' | 'cited', string>>,
): SignalAction['stages'] =>
  (['live', 'crawled', 'indexed', 'cited'] as const).map(key => ({
    key,
    at: reached[key] ? '2026-11-01T00:00:00Z' : null,
    detail: reached[key] || undefined,
  }))
const action = (over: Partial<SignalAction>): SignalAction => ({
  ...base,
  citations: [],
  windows: [],
  traffic: { ...base.traffic, visits: null },
  stages: stages({}),
  ...over,
})

describe('outcomeParts', () => {
  it('shows visitors and AI sites together, engines on hover', () => {
    const parts = outcomeParts(
      action({
        traffic: { ...base.traffic, visits: 88 },
        citations: [
          { prompt: 'a', engine: 'ChatGPT', at: '2026-11-02T00:00:00Z' },
          { prompt: 'b', engine: 'Perplexity', at: '2026-11-03T00:00:00Z' },
          { prompt: 'c', engine: 'ChatGPT', at: '2026-11-04T00:00:00Z' },
        ],
      }),
    )
    expect(parts.map(p => p.text)).toEqual(['88 visitors', '2 AI sites'])
    expect(parts[1]?.title).toBe('Cited by ChatGPT, Perplexity')
  })

  it('AI sites alone when no visitors, singular wording', () => {
    const parts = outcomeParts(
      action({ citations: [{ prompt: 'a', engine: 'ChatGPT', at: '2026-11-02T00:00:00Z' }] }),
    )
    expect(parts.map(p => p.text)).toEqual(['1 AI site'])
  })

  it('surfaces another improvement: AI crawls up after the action', () => {
    const row = {
      signal: 'AI crawler requests to this page / day',
      baseline: 2,
      after: { 7: 2.4, 14: 3.2, 30: null, 90: null },
    }
    const windows = [row]
    expect(outcomeParts(action({ windows })).map(p => p.text)).toEqual(['AI crawls up 60%'])
    const flat = [{ ...row, after: { 7: 2.1, 14: 2.2, 30: null, 90: null } }]
    expect(outcomeParts(action({ windows: flat, stages: stages({ live: 'x' }) }))[0]?.text).toBe(
      'Live, no results yet',
    )
  })

  it('without results it says where the action stands, muted, never a bare dash', () => {
    expect(
      outcomeParts(action({ stages: stages({ live: 'x', crawled: 'GPTBot' }) }))[0],
    ).toMatchObject({ text: 'Crawled by GPTBot', kind: 'status' })
    expect(outcomeParts(action({}))[0]).toMatchObject({ text: 'Not live yet', kind: 'status' })
  })

  it('zero visitors is not a result', () => {
    expect(
      outcomeParts(
        action({ traffic: { ...base.traffic, visits: 0 }, stages: stages({ live: 'x' }) }),
      )[0]?.kind,
    ).toBe('status')
  })
})
