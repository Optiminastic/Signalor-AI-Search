import { describe, expect, it } from 'vitest'

import { actionLedgerSchema, toSignalAction } from '@/lib/api/signals'

const RAW = {
  actions: [
    {
      id: 'growth_task:812',
      source: 'growth_task',
      kind: 'satellite_article',
      title: 'Best trail running shoes',
      target_url: 'https://brand.co.uk',
      placed_on: 'runnersdigest.co.uk',
      evidence_url: 'https://runnersdigest.co.uk/post',
      actor: 'signalor',
      status: 'done',
      at: '2026-10-28T09:12:00Z',
      stages: [
        { key: 'live', at: '2026-10-28T09:12:00Z', detail: 'Verified' },
        { key: 'crawled', at: null, detail: null },
      ],
      traffic: { clicks: null, visits: null, carts: null, orders: null, revenue: null },
      result: 'unknown',
      why: 'Live, but visits and orders are not measured yet.',
      windows: [],
    },
  ],
  sources: { growth_task: true, github_fix: false },
  days: 90,
}

describe('action ledger client', () => {
  it('maps the server action to the screen shape', () => {
    const [raw] = actionLedgerSchema.parse(RAW).actions
    const action = raw ? toSignalAction(raw) : undefined
    expect(action).toMatchObject({
      id: 'growth_task:812',
      kind: 'satellite_article',
      targetUrl: 'https://brand.co.uk',
      placedOn: 'runnersdigest.co.uk',
      actor: 'signalor',
      result: 'unknown',
    })
    expect(action?.stages[0]).toEqual({
      key: 'live',
      at: '2026-10-28T09:12:00Z',
      detail: 'Verified',
    })
    expect(action?.traffic.visits).toBeNull()
  })

  it('keeps the list working when the server adds a new kind or result', () => {
    const changed = {
      ...RAW,
      actions: [{ ...RAW.actions[0], kind: 'podcast', result: 'verified' }],
    }
    const [raw] = actionLedgerSchema.parse(changed).actions
    const action = raw ? toSignalAction(raw) : undefined
    expect(action?.kind).toBe('content')
    expect(action?.result).toBe('unknown')
  })

  it('reads sources so a failed one can be shown', () => {
    expect(actionLedgerSchema.parse(RAW).sources).toEqual({ growth_task: true, github_fix: false })
  })
})

describe('citations', () => {
  it('passes the citing prompts through, empty when absent', () => {
    const withCites = {
      ...RAW,
      actions: [
        {
          ...RAW.actions[0],
          citations: [
            { prompt: 'best trail shoes', engine: 'ChatGPT', at: '2026-11-12T00:00:00Z' },
          ],
        },
      ],
    }
    const [raw] = actionLedgerSchema.parse(withCites).actions
    expect(raw ? toSignalAction(raw).citations : []).toEqual([
      { prompt: 'best trail shoes', engine: 'ChatGPT', at: '2026-11-12T00:00:00Z' },
    ])
    const [plain] = actionLedgerSchema.parse(RAW).actions
    expect(plain ? toSignalAction(plain).citations : null).toEqual([])
  })
})
