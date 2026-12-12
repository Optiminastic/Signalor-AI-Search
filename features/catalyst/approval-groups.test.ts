import { describe, expect, it } from 'vitest'

import type { ActionResult } from '@/features/catalyst/agent-approvals'
import {
  approvalSummary,
  rowAction,
  splitPending,
  splitSettled,
} from '@/features/catalyst/approval-groups'
import type { AgentAction } from '@/lib/api/agent-mode-approvals'

function draft(id: string, kind: string, state = 'awaiting_approval'): AgentAction {
  return { id, kind, state } as unknown as AgentAction
}

function result(actionId: string, state: string): ActionResult {
  return {
    actionId,
    kind: 'send_outreach_email',
    state,
    taskTitle: 't',
    failure: '',
  } as ActionResult
}

const PENDING = [
  draft('a', 'publish_article'),
  draft('b', 'send_outreach_email'),
  draft('c', 'send_outreach_email', 'approved'),
  draft('d', 'publish_social_post'),
  draft('e', 'send_outreach_email'),
  draft('f', 'something_new'),
]

describe('splitPending', () => {
  it('groups drafts to review by type, in a fixed order, and leaves empty types out', () => {
    const { toApprove } = splitPending(PENDING)
    expect(toApprove.map(g => [g.label, g.actions.map(a => a.id)])).toEqual([
      ['Outreach emails', ['b', 'e']],
      ['Articles', ['a']],
      ['Social posts', ['d']],
      ['Other drafts', ['f']],
    ])
  })

  it('keeps already-approved drafts apart: they need nothing from the owner', () => {
    expect(splitPending(PENDING).goingOut.map(a => a.id)).toEqual(['c'])
  })
})

describe('summary and results', () => {
  it('counts what needs the owner first and leaves zero counts out', () => {
    const items = approvalSummary({
      pending: PENDING,
      attention: [result('x', 'needs_reconciliation')],
      needsContact: [],
    })
    expect(items.map(i => [i.label, i.needsYou])).toEqual([
      ['5 drafts to review', true],
      ['1 send to confirm', true],
      ['1 approved, going out', false],
    ])
    expect(approvalSummary({ pending: [], attention: [], needsContact: [] })).toEqual([])
  })

  it('separates what went out from what did not', () => {
    const { sent, notSent } = splitSettled([
      result('1', 'succeeded'),
      result('2', 'failed'),
      result('3', 'rejected'),
    ])
    expect(sent.map(r => r.actionId)).toEqual(['1'])
    expect(notSent.map(r => r.actionId)).toEqual(['2', '3'])
  })

  it('names what opening a row lets the owner do', () => {
    expect(rowAction('awaiting_approval')).toBe('Review')
    expect(rowAction('needs_reconciliation')).toBe('Confirm')
    expect(rowAction('succeeded')).toBe('View')
  })
})
