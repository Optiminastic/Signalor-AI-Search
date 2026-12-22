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

  it('draws a bubble per top source type in its colour, with its citations inside', () => {
    expect(html).toContain('background:var(--cat-src-brand)')
    expect(html).toContain('>50<')
    expect(html).toContain('Brand')
    expect(html).toContain('Social media')
  })

  it('lists each cited site with its logo, type and citations instead of category tiles', () => {
    expect(html).toContain('favicons?domain=g2.com')
    expect(html).toContain('href="https://g2.com"')
    expect(html.match(/data-site="true"/g)).toHaveLength(6)
    expect(html).toMatch(/Show all (<!-- -->)?15(<!-- -->)? sites/)
    expect(html).not.toContain('cite you across')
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
