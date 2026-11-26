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

  it('draws a tile per leading category with its share bar, big number and sites', () => {
    expect(html).toContain('Technology')
    expect(html).toContain('of citations of you come from')
    expect(html).toContain('like github.com, stackoverflow.com')
    expect(html).toContain('linear-gradient(90deg, #ff8f84, #f7c33f)')
    expect(html).toContain('favicons?domain=github.com')
  })

  it('shows six tiles and lists the remaining categories in one line', () => {
    expect(html.match(/<li class=/g)).toHaveLength(6)
    expect(html).toMatch(/\+2 more: .*Agriculture/)
  })

  it('counts categories and sites in the header and notes pending sites', () => {
    expect(html).toMatch(/>8<\/span> categories/)
    expect(html).toContain('Classifying 1 more site')
  })

  it('shows an empty state before any cited sites', () => {
    const empty = renderToStaticMarkup(
      <DomainAnalysisCard view={{ data: domainAnalysis([]), ...ready }} />,
    )
    expect(empty).toContain('No cited sites yet')
  })
})
