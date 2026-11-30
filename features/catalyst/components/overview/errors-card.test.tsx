import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { ErrorsCard } from '@/features/catalyst/components/overview/ErrorsCard'
import { DEMO_SITE_ERRORS } from '@/features/catalyst/overview-errors'

vi.mock('@/hooks/useBrandPath', () => ({
  useBrandPath: () => (p: string) => `/dashboard/acme/${p}`,
}))

describe('ErrorsCard', () => {
  it('shows counts by severity, the worst findings and the crawl counts', () => {
    const html = renderToStaticMarkup(
      <ErrorsCard state={{ errors: DEMO_SITE_ERRORS, isLoading: false, isError: false }} />,
    )
    expect(html).toContain('>Site errors')
    expect(html).toContain('412 pages crawled')
    expect(html).toMatch(/Critical<\/dt><dd[^>]*>2</)
    expect(html).toContain('14 pages return 404 Not Found')
    expect(html).toContain('14 broken links · 37 redirects · 1 security')
    expect(html).toContain('href="/dashboard/acme/visibility?tab=website&amp;view=siteone"')
  })

  it('says when there is no crawl yet', () => {
    const html = renderToStaticMarkup(
      <ErrorsCard state={{ errors: null, isLoading: false, isError: false }} />,
    )
    expect(html).toContain('No crawl yet')
  })
})
