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

  it('leads with the category most citations come from', () => {
    expect(html).toContain('Technology')
    expect(html).toContain('of the citations of you come from')
  })

  it('lists every category with its share, domain count and top site logos', () => {
    for (const label of ['Reviews', 'Community', 'Education', 'Agriculture']) {
      expect(html).toContain(label)
    }
    expect(html).toContain('favicons?domain=github.com')
    expect(html).toContain('2 domains')
  })

  it('says how many domains are still being classified', () => {
    expect(html).toContain('Classifying 1 more domain')
  })

  it('shows an empty state before any cited sites', () => {
    const empty = renderToStaticMarkup(
      <DomainAnalysisCard view={{ data: domainAnalysis([]), ...ready }} />,
    )
    expect(empty).toContain('No cited sites yet')
  })
})
