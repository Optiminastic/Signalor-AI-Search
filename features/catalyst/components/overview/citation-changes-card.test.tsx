import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { CitationChangesCard } from '@/features/catalyst/components/overview/CitationChangesCard'
import {
  citationChanges,
  domainTypes,
  withTypes,
} from '@/features/catalyst/overview-citation-changes'
import { DEMO_CITATIONS, DEMO_PREVIOUS_CITATIONS } from '@/features/catalyst/overview-demo-sections'

const rows = citationChanges(DEMO_CITATIONS, DEMO_PREVIOUS_CITATIONS)
const ready = { isLoading: false, isError: false }

describe('CitationChangesCard', () => {
  const html = renderToStaticMarkup(
    <CitationChangesCard changes={{ rows, hasPrevious: true, ...ready }} />,
  )

  it('has a tab per change type with its count in a badge', () => {
    for (const label of ['All', 'New', 'Increased', 'Decreased', 'Stable']) {
      expect(html).toContain(label)
    }
    expect(html).toMatch(new RegExp(`All<span[^>]*>${rows.length}</span>`))
  })

  it('shows each source with its citations, share and where the share came from', () => {
    expect(html).toContain('reddit.com')
    expect(html).toContain('74 citations')
    expect(html).toMatch(/\d+(\.\d)?% → 18%/)
    expect(html).toContain('Not cited before')
  })

  it('marks your site and competitors with chips and status with a word and icon', () => {
    expect(html).toContain('>You<')
    expect(html).toContain('>Competitor<')
    expect(html).toContain('Increased</span>')
  })

  it('names the kind of site beside the citations, and leaves it out while unknown', () => {
    const types = domainTypes([
      { domain: 'www.reddit.com', category: 'forums' },
      { domain: 'g2.com', category: null },
    ])
    const typed = withTypes(rows, types)
    expect(typed.find(r => r.domain === 'reddit.com')?.category).toBe('forums')
    expect(typed.find(r => r.domain === 'g2.com')?.category).toBeUndefined()
    const table = renderToStaticMarkup(
      <CitationChangesCard changes={{ rows: typed, hasPrevious: true, ...ready }} />,
    )
    expect(table).toContain('Community &amp; Q&amp;A Forums')
  })

  it('is read-only: a Domain coverage column, no next step and no links', () => {
    expect(html).toContain('Domain coverage')
    expect(html).not.toContain('Next step')
    expect(html).not.toContain('<a ')
  })

  it('shows 10 sources per page, with the rest on the next pages', () => {
    expect(html.match(/<tr/g)?.length).toBe(Math.min(rows.length, 10) + 1)
    if (rows.length > 10) expect(html).toMatch(/Page (<!-- -->)?1(<!-- -->)? of/)
  })

  it('explains that changes come later when there is no earlier analysis', () => {
    const first = renderToStaticMarkup(
      <CitationChangesCard
        changes={{ rows: citationChanges(DEMO_CITATIONS, undefined), hasPrevious: false, ...ready }}
      />,
    )
    expect(first).toContain('Changes appear after your next analysis')
    expect(first).not.toContain('Stable</span>')
  })
})
