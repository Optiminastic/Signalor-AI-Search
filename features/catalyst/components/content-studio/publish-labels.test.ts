import { describe, expect, it } from 'vitest'

import { publicationSchema } from '@/lib/api/content-studio'

import { editLabel, publicationSummary } from './publish-labels'

const pub = (over: Record<string, unknown>) =>
  publicationSchema.parse({
    id: 1,
    draft_id: 2,
    platform: 'wordpress',
    mode: 'draft',
    status: 'done',
    created_at: '2026-12-16T10:00:00Z',
    ...over,
  })

describe('publication labels', () => {
  it('says where and how', () => {
    expect(publicationSummary(pub({}))).toBe('Draft on WordPress')
    expect(publicationSummary(pub({ platform: 'shopify', mode: 'live' }))).toBe('Live on Shopify')
  })

  it('adds the time for a scheduled send', () => {
    const text = publicationSummary(pub({ mode: 'scheduled', publish_at: '2027-01-12T10:00:00Z' }))
    expect(text.startsWith('Scheduled on WordPress for ')).toBe(true)
  })

  it('names the edit link per platform', () => {
    expect(editLabel(pub({ platform: 'github' }))).toBe('Open pull request')
    expect(editLabel(pub({ platform: 'shopify' }))).toBe('Edit in Shopify')
  })
})
