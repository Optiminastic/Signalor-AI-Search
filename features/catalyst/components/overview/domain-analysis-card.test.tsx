import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { DomainAnalysisCard } from '@/features/catalyst/components/overview/DomainAnalysisCard'
import { domainAnalysis } from '@/features/catalyst/domain-categories'
import { DEMO_DOMAINS } from '@/features/catalyst/overview-demo-sections'

const ready = { isLoading: false, isError: false }

describe('DomainAnalysisCard', () => {
  const html = renderToStaticMarkup(
    <DomainAnalysisCard view={{ data: domainAnalysis(DEMO_DOMAINS), ...ready }} />,
  )

  it('draws a donut arc per source type in its colour, with the total citations inside', () => {
    expect(html).toContain('data-arc="brand"')
    expect(html).toContain('stroke="var(--cat-src-brand)"')
    expect(html).toContain('>149<')
    expect(html).toContain('Social media')
  })

  it('lists each category with its share, and no site table', () => {
    expect(html).toContain('Blogs &amp; personal sites')
    expect(html).not.toContain('<table')
    expect(html).not.toContain('All categories')
  })

  it('notes sites still being classified in the header', () => {
    expect(html).toMatch(/>7<\/span> categories/)
    expect(html).toMatch(/Classifying (<!-- -->)?1(<!-- -->)? (<!-- -->)?site/)
  })

  it('shows an empty state before any cited sites', () => {
    const empty = renderToStaticMarkup(
      <DomainAnalysisCard view={{ data: domainAnalysis([]), ...ready }} />,
    )
    expect(empty).toContain('No cited sites yet')
  })
})
