import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { CitedUrlsPages } from '@/features/catalyst/components/cited-urls/CitedUrlsPages'
import type { CitedUrl } from '@/lib/api/cited-urls'

vi.mock('@/hooks/useActiveProject', () => ({ useActiveProject: () => ({ slug: 'run' }) }))
vi.mock('@/hooks/useDomainTypes', () => ({
  useDomainTypes: () => new Map([['etsy.com', 'marketplaces']]),
}))
vi.mock('@/features/catalyst/components/cited-urls/CitedUrlsTable', () => ({
  CitedUrlsTable: ({ rows }: { rows: CitedUrl[] }) => <i>{rows.map(r => `[${r.url}]`).join('')}</i>,
}))

const rows = (count: number): CitedUrl[] =>
  Array.from({ length: count }, (_, i) => ({ url: `p${i + 1}` }) as CitedUrl)
const html = (count: number): string =>
  renderToStaticMarkup(<CitedUrlsPages rows={rows(count)} compared={false} />).replaceAll(
    '<!-- -->',
    '',
  )

describe('CitedUrlsPages', () => {
  it('shows 25 pages at a time and where they are in the list', () => {
    const out = html(60)
    expect(out).toContain('[p25]')
    expect(out).not.toContain('[p26]')
    expect(out).toContain('Showing 1–25 of 60 pages')
  })

  it('has no page buttons when everything fits', () => {
    expect(html(25)).not.toContain('Showing')
  })
})
