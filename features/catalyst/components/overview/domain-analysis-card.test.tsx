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

  it('lists a row per category with its share bar, sites, citations and top sites', () => {
    expect(html).toContain('Technology')
    expect(html).toContain('>26%<')
    // each category in its own colour: technology blue, agriculture lime
    expect(html).toContain('background:#3b9ae0')
    expect(html).toContain('background:#84cc16')
    expect(html).toMatch(/github\.com<span[^>]*>\+1</)
    expect(html).toContain('favicons?domain=github.com')
    for (const head of ['Sites', 'Citations', 'Per site', 'Top sites']) expect(html).toContain(head)
  })

  it('shows eight rows at most, highlighting the leading category', () => {
    expect(html.match(/<tr class="border-t/g)).toHaveLength(8)
    expect(html).toContain('bg-[var(--cat-hover)]/60')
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
