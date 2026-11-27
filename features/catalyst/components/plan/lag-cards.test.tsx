import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { LagCards } from '@/features/catalyst/components/plan/LagCards'
import { learnedLags } from '@/features/catalyst/plan/plan-forecast'
import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'

describe('LagCards', () => {
  const html = renderToStaticMarkup(
    <LagCards
      summary={learnedLags(SAMPLE_DELIVERABLES)}
      awaiting={2}
      onAwaitingClick={() => undefined}
    />,
  )

  it('shows the median turnaround learned from the sample deliverables', () => {
    expect(html).toContain('Tech &amp; Schema Lag')
    expect(html).toContain('>16d<')
    expect(html).toContain('>4d<')
  })

  it('marks a group with no delivered items yet as an estimate (off-page uses the default)', () => {
    expect(html).toContain('>12d<')
    expect(html.match(/>estimate</g)).toHaveLength(1)
  })

  it('counts deliverables awaiting the client', () => {
    expect(html).toContain('2 items')
  })
})
