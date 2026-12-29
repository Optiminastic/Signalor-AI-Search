import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { PillarRingsCard } from '@/features/catalyst/components/overview/PillarRingsCard'
import type { PillarScore } from '@/features/catalyst/overview-site-audit'

vi.mock('@/hooks/useBrandPath', () => ({ useBrandPath: () => (p: string) => `/${p}` }))
vi.mock('@/features/catalyst/components/overview/AiReadinessSection', () => ({
  AiReadinessSection: () => <p>AI readiness</p>,
}))

const PILLARS = [{ key: 'content', label: 'Content', value: 72 }] as unknown as PillarScore[]

describe('PillarRingsCard', () => {
  it('draws each pillar with its score and AI readiness under them', () => {
    const html = renderToStaticMarkup(<PillarRingsCard pillars={PILLARS} />)
    expect(html).toContain('Content, 72')
    expect(html).toContain('AI readiness')
    expect(html).not.toContain('competitor')
  })

  it('says so when the analysis has no pillar scores', () => {
    const html = renderToStaticMarkup(<PillarRingsCard pillars={[]} />)
    expect(html).toContain('No pillar scores yet')
    expect(html).not.toContain('<svg viewBox="-24')
  })
})
