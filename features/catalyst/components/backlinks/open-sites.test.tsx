import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { OpenSites } from '@/features/catalyst/components/backlinks/OpenSites'
import { citationGapsSchema } from '@/lib/api/prompts'

const SITE = { domain: 'reddit.com', prompts_won: 3, citations: 7, example_url: '' }

describe('OpenSites', () => {
  it('lists a platform with its kind and what to do there, and nothing to buy', () => {
    const html = renderToStaticMarkup(<OpenSites sites={[{ ...SITE, category: 'forums' }]} />)
    expect(html).toContain('reddit.com')
    expect(html).toContain('Community &amp; Q&amp;A Forums')
    expect(html).toContain('Answer questions openly')
    expect(html).not.toMatch(/<(a|button)\b/)
  })

  it('still gives advice while the kind is being worked out', () => {
    const html = renderToStaticMarkup(<OpenSites sites={[{ ...SITE, category: null }]} />)
    expect(html).toContain('Take part from your own account')
  })

  it('shows nothing when no open site was cited', () => {
    expect(renderToStaticMarkup(<OpenSites sites={[]} />)).toBe('')
  })

  it('reads a report from a server that does not send open sites, and drops locked rows', () => {
    expect(citationGapsSchema.parse({ targets: [] }).open_sites).toEqual([])
    const masked = citationGapsSchema.parse({ open_sites: [SITE, { ...SITE, locked: true }] })
    expect(masked.open_sites).toHaveLength(1)
  })
})
