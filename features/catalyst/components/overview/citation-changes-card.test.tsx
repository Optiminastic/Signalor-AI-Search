import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { CitationChangesCard } from '@/features/catalyst/components/overview/CitationChangesCard'
import { citationChanges } from '@/features/catalyst/overview-citation-changes'
import { DEMO_CITATIONS, DEMO_PREVIOUS_CITATIONS } from '@/features/catalyst/overview-demo-sections'

const rows = citationChanges(DEMO_CITATIONS, DEMO_PREVIOUS_CITATIONS)

describe('CitationChangesCard', () => {
  const html = renderToStaticMarkup(
    <CitationChangesCard changes={{ rows, hasPrevious: true, isLoading: false, isError: false }} />,
  )

  it('has a tab per change type with its count', () => {
    for (const label of ['Top', 'New', 'Increased', 'Decreased', 'Stable'])
      expect(html).toContain(label)
    expect(html).toContain(`Top ${rows.length}`)
  })

  it('lists sources with citations, share, change and a status word', () => {
    expect(html).toContain('reddit.com')
    expect(html).toContain('>74<')
    expect(html).toContain('>Increased<')
    expect(html).toContain('>New<')
  })

  it('explains that changes come later when there is no earlier analysis', () => {
    const first = renderToStaticMarkup(
      <CitationChangesCard
        changes={{
          rows: citationChanges(DEMO_CITATIONS, undefined),
          hasPrevious: false,
          isLoading: false,
          isError: false,
        }}
      />,
    )
    expect(first).toContain('Changes appear after your next analysis')
    expect(first).not.toContain('>Stable<')
  })
})
