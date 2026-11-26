import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { TopSourcesCard } from '@/features/catalyst/components/overview/TopSourcesCard'
import { DEMO_CITATIONS } from '@/features/catalyst/overview-demo-sections'

describe('TopSourcesCard', () => {
  const html = renderToStaticMarkup(
    <TopSourcesCard citations={{ data: DEMO_CITATIONS, isLoading: false, isError: false }} />,
  )

  it('leads with your share of citations and the yours / competitors / others split', () => {
    expect(html).toContain('9.7%')
    expect(html).toContain('of citations are your site')
    expect(html).toContain('Competitors 12.6%')
  })

  it('lists the top sites with logos, marking your site and competitors', () => {
    expect(html).toContain('reddit.com')
    expect(html).toContain('favicons?domain=reddit.com')
    expect(html).toContain('>You<')
    expect(html).toContain('>Competitor<')
  })

  it('shows an empty state before any citations', () => {
    const empty = renderToStaticMarkup(
      <TopSourcesCard citations={{ data: undefined, isLoading: false, isError: false }} />,
    )
    expect(empty).toContain('No citations yet')
  })
})
