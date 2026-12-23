import { describe, expect, it } from 'vitest'

import {
  draftSummary,
  filterOf,
  filterOptions,
  matchesFilter,
  shortDate,
} from '@/features/catalyst/approval-filters'
import type { AgentAction } from '@/lib/api/agent-mode-approvals'

function action(over: Partial<AgentAction>): AgentAction {
  return {
    id: 'a1',
    kind: 'send_outreach_email',
    connector: 'gmail',
    state: 'awaiting_approval',
    task: {
      id: 1,
      title: 'Pitch TechRadar',
      channel: 'outreach',
      target: 'techradar.com',
      scheduledFor: '2026-12-24',
      status: 'awaiting_approval',
    },
    version: 1,
    payloadHash: 'x'.repeat(64),
    content: null,
    approvalExpiresAt: null,
    createdAt: '2026-12-20T09:00:00Z',
    updatedAt: '2026-12-20T09:00:00Z',
    ...over,
  }
}

describe('filters', () => {
  it('puts follow-ups with outreach emails and satellite articles with articles', () => {
    expect(filterOf('send_follow_up')).toBe('email')
    expect(filterOf('publish_satellite_article')).toBe('article')
    expect(filterOf('publish_social_post')).toBe('social')
  })

  it('offers All plus each type present, with counts', () => {
    const options = filterOptions(['send_outreach_email', 'send_follow_up', 'publish_article'])
    expect(options.map(o => [o.key, o.count])).toEqual([
      ['all', 3],
      ['email', 2],
      ['article', 1],
    ])
  })

  it('offers no filters when there is only one type, or nothing', () => {
    expect(filterOptions(['send_outreach_email', 'send_follow_up'])).toEqual([])
    expect(filterOptions([])).toEqual([])
  })

  it('matches by type, and All matches everything', () => {
    expect(matchesFilter('all', 'publish_article')).toBe(true)
    expect(matchesFilter('email', 'send_follow_up')).toBe(true)
    expect(matchesFilter('email', 'publish_article')).toBe(false)
  })
})

describe('draftSummary', () => {
  it('reads an email draft: subject, recipient and the start of the message', () => {
    const summary = draftSummary(
      action({
        content: {
          type: 'email',
          subject: 'A source for your CRM roundup',
          body: 'Hi there,\n\nfull body with footer',
          recipientDomain: 'techradar.com',
          sender: 'me@brand.com',
          message: 'Hi there,\n\n**Loved** your roundup.',
          footer: null,
          reviewNotes: [],
        },
      }),
    )
    expect(summary.type).toBe('Outreach email')
    expect(summary.title).toBe('A source for your CRM roundup')
    expect(summary.destination).toBe('To a contact at techradar.com')
    expect(summary.preview).toBe('Hi there, Loved your roundup.')
  })

  it('cuts a long preview and marks the cut', () => {
    const summary = draftSummary(
      action({
        kind: 'publish_article',
        content: {
          type: 'article',
          title: 'What is GEO?',
          metaDescription: 'x'.repeat(400),
          slug: 'geo',
          markdown: '# GEO',
          platform: 'wordpress',
          destination: 'wordpress',
          answer: null,
          reviewNotes: [],
        },
      }),
    )
    expect(summary.preview.endsWith('…')).toBe(true)
    expect(summary.preview.length).toBeLessThanOrEqual(181)
    expect(summary.destination).toBe('On wordpress')
  })

  it('falls back to the task when the draft cannot be shown', () => {
    expect(draftSummary(action({ content: null }))).toEqual({
      type: 'Outreach email',
      title: 'Pitch TechRadar',
      destination: '',
      preview: '',
    })
  })
})

describe('shortDate', () => {
  it('formats a date and tolerates a bad one', () => {
    expect(shortDate('2026-12-20T09:00:00Z')).toMatch(/Dec (19|20|21)/)
    expect(shortDate('nope')).toBe('')
  })
})
