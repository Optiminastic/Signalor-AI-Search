import { describe, expect, it } from 'vitest'

import {
  anyDrafting,
  outreachCards,
  progressLine,
  siteName,
} from '@/features/catalyst/components/agent-page/outreach-cards'
import type { AgentAction, PlanTaskAction } from '@/lib/api/agent-mode-approvals'

function task(id: number, overrides: Partial<PlanTaskAction> = {}): PlanTaskAction {
  return {
    taskId: id,
    taskTitle: 'Get listed',
    taskStatus: 'planned',
    tactic: 'listicle_inclusion',
    target: 'forbes.com',
    targetUrl: 'https://forbes.com/advisor/top-crms',
    scheduledFor: '2026-12-14',
    action: null,
    failure: '',
    needsContact: null,
    ...overrides,
  }
}

const drafted = {
  id: 'a1',
  kind: 'send_outreach_email',
  state: 'awaiting_approval' as const,
  version: 1,
}
const pendingEmail = {
  id: 'a1',
  content: { type: 'email', subject: 'Top CRMs for Startups 2026 - suggested addition' },
} as unknown as AgentAction

describe('outreachCards', () => {
  it('shows one card per started task, in the order the reply started them', () => {
    const cards = outreachCards([2, 1], [task(1), task(2, { target: 'techradar.com' })], [])
    expect(cards.map(c => c.site)).toEqual(['techradar.com', 'forbes.com'])
  })

  it('uses the email subject once the draft exists, the page before that', () => {
    const [writing] = outreachCards([1], [task(1)], [])
    expect(writing.state).toBe('drafting')
    expect(writing.subtitle).toBe('forbes.com/advisor/top-crms')
    const [ready] = outreachCards([1], [task(1, { action: drafted })], [pendingEmail])
    expect(ready.state).toBe('drafted')
    expect(ready.subtitle).toBe('Top CRMs for Startups 2026 - suggested addition')
  })

  it('marks sites that need a contact, sent ones and ones that could not be drafted', () => {
    const needs = { domain: 'pcmag.com', reason: 'No email found' }
    const states = outreachCards(
      [1, 2, 3],
      [
        task(1, { needsContact: needs }),
        task(2, { taskStatus: 'done' }),
        task(3, { taskStatus: 'failed' }),
      ],
      [],
    ).map(c => c.state)
    expect(states).toEqual(['needs_contact', 'sent', 'closed'])
  })

  it('offers the LinkedIn profile a contact finder knew when the site had no email', () => {
    const needs = {
      domain: 'techradar.com',
      reason: 'No email',
      linkedin_url: 'https://www.linkedin.com/in/bo',
      contact_name: 'Bo',
      contact_title: 'Editor',
    }
    const [card] = outreachCards([1], [task(1, { needsContact: needs })], [])
    expect(card.linkedin).toEqual({ url: 'https://www.linkedin.com/in/bo', who: 'Bo, Editor' })
    expect(outreachCards([1], [task(1)], [])[0].linkedin).toBeNull()
  })

  it('leaves out tasks it can no longer see', () => {
    expect(outreachCards([9], [task(1)], [])).toEqual([])
  })
})

describe('progress', () => {
  it('says it is writing while any draft is in progress, then what it wrote', () => {
    const cards = outreachCards([1, 2], [task(1), task(2, { action: drafted })], [])
    expect(progressLine(cards)).toEqual({
      text: 'Writing 2 personalized outreach emails…',
      working: true,
    })
    expect(anyDrafting(cards)).toBe(true)
    const done = outreachCards([2], [task(2, { action: drafted })], [])
    expect(progressLine(done)).toEqual({
      text: 'Wrote 1 personalized outreach email',
      working: false,
    })
  })

  it('names sites from their domain', () => {
    expect(siteName('www.PCMag.com')).toBe('pcmag.com')
    expect(siteName('forbes.com')).toBe('forbes.com')
  })
})
