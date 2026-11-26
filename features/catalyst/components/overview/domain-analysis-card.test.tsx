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

  it('draws a bubble per top category in its colour, with its citations inside', () => {
    expect(html).toContain('background:#3b9ae0')
    expect(html).toContain('>35<')
    expect(html).toContain('Technology')
  })

  it('lists the top categories with citations, share and a bar', () => {
    expect(html).toContain('(26%)')
    expect(
      html.match(/rounded-xl border border-\[var\(--cat-card-border\)\] px-3 py-2"/g),
    ).toHaveLength(5)
  })

  it('ends with the most-cited sites and the totals', () => {
    expect(html).toContain('favicons?domain=github.com')
    expect(html).toContain('13 sites')
    expect(html).toContain('across 8 categories')
  })

  it('counts categories and sites in the header and notes pending sites', () => {
    expect(html).toMatch(/>8<\/span> categories/)
    expect(html).toMatch(/Classifying (<!-- -->)?1(<!-- -->)? (<!-- -->)?site/)
  })

  it('shows an empty state before any cited sites', () => {
    const empty = renderToStaticMarkup(
      <DomainAnalysisCard view={{ data: domainAnalysis([]), ...ready }} />,
    )
    expect(empty).toContain('No cited sites yet')
  })
})
