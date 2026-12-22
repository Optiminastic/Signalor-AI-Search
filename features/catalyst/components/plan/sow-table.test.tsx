import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { SowTable } from '@/features/catalyst/components/plan/SowTable'
import { SAMPLE_DELIVERABLES, SAMPLE_SOW } from '@/features/catalyst/plan/plan-sample'
import { sowProgress } from '@/features/catalyst/plan/plan-sow'

describe('SowTable', () => {
  const html = renderToStaticMarkup(
    <SowTable
      rows={sowProgress(SAMPLE_SOW, SAMPLE_DELIVERABLES, new Date('2026-11-27T12:00:00Z'))}
    />,
  )

  it('lists each pillar with its quota, progress and who does what', () => {
    expect(html).toContain('Off-Page &amp; Citations')
    expect(html).toContain('20 Placements / Mo')
    expect(html).toContain('Outreach, placements &amp; citation tracking')
    expect(html).toContain('Brand angle &amp; PR quote approvals')
  })

  it('shows progress as done / quota with a percentage, and Done when met', () => {
    expect(html).toMatch(/12 \/ 20/)
    expect(html).toContain('60%')
    expect(html).toContain('>Done<')
  })

  it('shows the estimated GEO lift', () => {
    expect(html).toContain('+4 pts')
    expect(html).toContain('Retention')
  })
})
