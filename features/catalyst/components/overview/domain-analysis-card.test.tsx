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
    expect(html).toContain('Social Media')
  })

  it('lists each category under Type, Sites and Share of citations headers', () => {
    expect(html).toContain('Independent Blogs &amp; Listicles')
    for (const header of ['Type', 'Sites', 'Share of citations']) {
      expect(html).toMatch(new RegExp(`<th[^>]*>${header}</th>`))
    }
    expect(html).not.toContain('All categories')
  })

  it('notes sites still being classified in the header', () => {
    expect(html).toMatch(/>9<\/span> categories/)
    expect(html).toMatch(/Classifying (<!-- -->)?1(<!-- -->)? (<!-- -->)?site/)
  })

  it('says so when the sites come from answers that do not name the brand', () => {
    const all = renderToStaticMarkup(
      <DomainAnalysisCard
        view={{ data: domainAnalysis(DEMO_DOMAINS), fromAllAnswers: true, ...ready }}
      />,
    )
    expect(all).toContain('No AI response names you yet')
    expect(html).not.toContain('No AI response names you yet')
  })

  it('shows an empty state before any cited sites', () => {
    const empty = renderToStaticMarkup(
      <DomainAnalysisCard view={{ data: domainAnalysis([]), ...ready }} />,
    )
    expect(empty).toContain('No cited sites yet')
  })
})
