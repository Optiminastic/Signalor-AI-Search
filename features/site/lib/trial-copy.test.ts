import { describe, expect, it } from 'vitest'

import {
  billingStatusBadge,
  billingStatusLine,
  cancelPrompt,
  trialCtaLabel,
  trialNote,
} from './trial-copy'

const END = 'Dec 25, 2026'

describe('plan card copy', () => {
  it('names the trial length on the button', () => {
    expect(trialCtaLabel(7)).toBe('Start 7-day free trial')
  })

  it('says nothing is charged during the trial and what happens after', () => {
    expect(trialNote(7, '£79.99')).toBe(
      'No charge for 7 days. Then £79.99/month unless you cancel.',
    )
  })
})

describe('billing status line', () => {
  it('explains a running trial and when the charge happens', () => {
    const sub = { status: 'trialing', cancel_at_period_end: false }
    expect(billingStatusLine(sub, END)).toBe(
      'Free trial ends on Dec 25, 2026. You are charged then unless you cancel.',
    )
  })

  it('confirms a cancelled trial will not be charged', () => {
    const sub = { status: 'trialing', cancel_at_period_end: true }
    expect(billingStatusLine(sub, END)).toBe(
      'Trial cancelled. You will not be charged. Access ends on Dec 25, 2026.',
    )
  })

  it('confirms a cancelled paid plan keeps access until the period ends', () => {
    const sub = { status: 'active', cancel_at_period_end: true }
    expect(billingStatusLine(sub, END)).toBe('Cancelled. Access ends on Dec 25, 2026.')
  })

  it('leaves ordinary subscriptions to the existing wording', () => {
    expect(billingStatusLine({ status: 'active', cancel_at_period_end: false }, END)).toBeNull()
    expect(billingStatusLine({ status: 'trialing' }, null)).toBeNull()
  })
})

describe('billing badge and cancel prompt', () => {
  it('shows a trial as a free trial, and a pending cancellation as cancelling', () => {
    expect(billingStatusBadge({ status: 'trialing' })).toBe('free trial')
    expect(billingStatusBadge({ status: 'active', cancel_at_period_end: true })).toBe('cancelling')
    expect(billingStatusBadge({ status: 'past_due' })).toBe('past due')
  })

  it('tells a trial customer they keep access and are not charged', () => {
    expect(cancelPrompt({ status: 'trialing' }, END)).toBe(
      'Cancel your free trial? You keep full access until Dec 25, 2026 and you will not be charged.',
    )
  })

  it('tells a paying customer the plan will not renew', () => {
    expect(cancelPrompt({ status: 'active' }, END)).toBe(
      'Cancel your plan? You keep access until Dec 25, 2026 and it will not renew.',
    )
  })

  it('does not invent a date when none is known', () => {
    expect(cancelPrompt({ status: 'active' }, null)).toBe(
      'Cancel your plan? You keep access until the end of this period and it will not renew.',
    )
  })
})
