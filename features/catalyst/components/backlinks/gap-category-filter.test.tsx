import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ALL_SITES } from '@/features/catalyst/components/backlinks/gap-categories'
import { GapCategoryFilter } from '@/features/catalyst/components/backlinks/GapCategoryFilter'
import { citationGapSchema } from '@/lib/api/prompts'

const GAPS = [
  citationGapSchema.parse({ domain: 'g2.com', category: 'reviews' }),
  citationGapSchema.parse({ domain: 'x.io', category: null }),
]

describe('GapCategoryFilter', () => {
  it('shows All, every one of the 13 categories and a Still sorting chip', () => {
    const html = renderToStaticMarkup(
      <GapCategoryFilter gaps={GAPS} value={ALL_SITES} onChange={() => undefined} />,
    )
    expect(html.match(/<button/g)).toHaveLength(1 + 13 + 1)
    expect(html).toContain('Review Platforms')
    expect(html).toContain('Still sorting')
  })

  it('disables a category with no sites and marks the chosen one pressed', () => {
    const html = renderToStaticMarkup(
      <GapCategoryFilter gaps={GAPS} value="reviews" onChange={() => undefined} />,
    )
    expect(html).toContain('aria-pressed="true"')
    expect(html).toMatch(/disabled=""[^>]*>[^<]*(<span[^>]*><\/span>)?Community/)
  })

  it('leaves out Still sorting when every site has a category', () => {
    const html = renderToStaticMarkup(
      <GapCategoryFilter gaps={[GAPS[0]]} value={ALL_SITES} onChange={() => undefined} />,
    )
    expect(html).not.toContain('Still sorting')
  })
})
