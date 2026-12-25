import { describe, expect, it } from 'vitest'

import type { ActionResult } from '@/features/catalyst/agent-approvals'
import {
  draftType,
  stateSplit,
  typeSplit,
} from '@/features/catalyst/components/agent-page/approvals/approvals-model'
import { countOf, total } from '@/features/catalyst/components/agent-page/charts/chart-model'
import type { ActionState, AgentAction } from '@/lib/api/agent-mode-approvals'

const action = (id: string, kind: string, state: ActionState): AgentAction =>
  ({ id, kind, state }) as unknown as AgentAction
const result = (actionId: string, kind: string, state: ActionState): ActionResult => ({
  actionId,
  kind,
  state,
  taskTitle: '',
  failure: '',
})

const COUNTED = {
  pending: [
    action('a', 'send_outreach_email', 'awaiting_approval'),
    action('b', 'send_follow_up', 'awaiting_approval'),
    action('c', 'publish_article', 'approved'),
  ],
  results: [
    result('d', 'publish_social_post', 'succeeded'),
    result('e', 'send_outreach_email', 'failed'),
    result('f', 'send_outreach_email', 'rejected'),
    result('g', 'publish_article', 'needs_reconciliation'),
    result('h', 'send_outreach_email', 'dispatching'),
  ],
}

describe('draftType', () => {
  it('reads a kind the way the row icons do', () => {
    expect(draftType('publish_article')).toBe('article')
    expect(draftType('publish_satellite_article')).toBe('article')
    expect(draftType('publish_social_post')).toBe('social')
    expect(draftType('send_follow_up')).toBe('follow_up')
    expect(draftType('send_outreach_email')).toBe('email')
  })
})

describe('typeSplit', () => {
  it('counts every action by type, in the list order, each in its own colour', () => {
    const slices = typeSplit(COUNTED)
    expect(slices.map(s => [s.key, s.count])).toEqual([
      ['email', 4],
      ['follow_up', 1],
      ['article', 2],
      ['social', 1],
    ])
    expect(new Set(slices.map(s => s.color)).size).toBe(slices.length)
  })

  it('leaves out types with nothing, and is empty when there is nothing', () => {
    const emails = typeSplit({ pending: COUNTED.pending.slice(0, 1), results: [] })
    expect(emails.map(s => s.key)).toEqual(['email'])
    expect(typeSplit({ pending: [], results: [] })).toEqual([])
  })
})

describe('stateSplit', () => {
  it('counts every action by where it stands, listing every state', () => {
    const slices = stateSplit(COUNTED)
    expect(slices.map(s => [s.key, s.count])).toEqual([
      ['waiting', 2],
      ['unknown', 1],
      ['progress', 2],
      ['success', 1],
      ['danger', 1],
      ['closed', 1],
    ])
    expect(total(slices)).toBe(total(typeSplit(COUNTED)))
  })

  it('keeps every state at 0 when there is nothing', () => {
    const slices = stateSplit({ pending: [], results: [] })
    expect(slices).toHaveLength(6)
    expect(total(slices)).toBe(0)
  })

  it('counts an action listed both as pending and as a result once', () => {
    const twice = {
      pending: [action('a', 'send_outreach_email', 'approved')],
      results: [result('a', 'send_outreach_email', 'dispatching')],
    }
    expect(total(stateSplit(twice))).toBe(1)
    expect(countOf(stateSplit(twice), 'progress')).toBe(1)
  })
})
