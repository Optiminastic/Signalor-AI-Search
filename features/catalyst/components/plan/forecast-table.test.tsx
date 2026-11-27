import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ForecastTable } from '@/features/catalyst/components/plan/ForecastTable'
import { DEFAULT_LAGS } from '@/features/catalyst/plan/plan-forecast'
import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'
import type { PlanFilter } from '@/features/catalyst/plan/plan-view-model'

const noop = (): void => undefined
const render = (filter: PlanFilter): string =>
  renderToStaticMarkup(
    <ForecastTable
      deliverables={SAMPLE_DELIVERABLES}
      lags={DEFAULT_LAGS}
      filter={filter}
      onFilter={noop}
      actions={{ onShare: noop, onVerify: noop }}
    />,
  )

describe('ForecastTable', () => {
  it('lists every deliverable with its tags, timeline and status', () => {
    const html = render('all')
    expect(html).toContain('5 deliverables')
    expect(html).toContain('Organization &amp; Person sameAs Schema')
    expect(html).toContain('Client Dev')
    expect(html).toContain('Nov 18 (16d)')
    expect(html).toContain('Impact Verified')
  })

  it('offers the action that fits each status', () => {
    const html = render('all')
    expect(html).toContain('Share ↗')
    expect(html.match(/>Verify</g)).toHaveLength(2)
    expect(html).toContain('>Details<')
  })

  it('filters to what is awaiting the client', () => {
    const html = render('awaiting_client')
    expect(html).toContain('2 deliverables')
    expect(html).not.toContain('Product Page FAQPage JSON-LD')
  })

  it('says so when a filter leaves nothing', () => {
    const html = renderToStaticMarkup(
      <ForecastTable
        deliverables={[]}
        lags={DEFAULT_LAGS}
        filter="all"
        onFilter={noop}
        actions={{ onShare: noop, onVerify: noop }}
      />,
    )
    expect(html).toContain('No deliverables in this view.')
  })
})
