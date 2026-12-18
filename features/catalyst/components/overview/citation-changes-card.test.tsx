import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { CitationChangesCard } from '@/features/catalyst/components/overview/CitationChangesCard'
import { citationChanges } from '@/features/catalyst/overview-citation-changes'
import { DEMO_CITATIONS, DEMO_PREVIOUS_CITATIONS } from '@/features/catalyst/overview-demo-sections'

// The real button starts a draft through the router and the API; here it only shows its topic.
vi.mock('@/features/catalyst/components/DraftPageButton', () => ({
  DraftPageButton: ({ topic }: { topic: string }) => <button data-topic={topic}>Draft page</button>,
}))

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

  it('offers a Draft page button on every source except your own', () => {
    const buttons = html.match(/data-topic="[^"]*"/g) ?? []
    expect(buttons).toHaveLength(rows.filter(r => !r.isBrand).length)
    expect(html).toMatch(/data-topic="Why choose us over [^"]+"/)
    expect(html).toMatch(/data-topic="What [^"]+ is cited for in AI answers"/)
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
