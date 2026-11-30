import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { LagStrip } from '@/features/catalyst/components/plan/LagStrip'
import { PlanTable, type TableSelection } from '@/features/catalyst/components/plan/PlanTable'
import { DEFAULT_LAGS, DEFAULT_PICKUP, learnedLags } from '@/features/catalyst/plan/plan-forecast'
import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'

const noop = (): void => undefined
const selection = (ids: string[]): TableSelection => ({
  selected: new Set(ids),
  onSelect: noop,
  onSelectAll: noop,
  onClear: noop,
  onShareSelected: noop,
  onVerifySelected: noop,
})
const actions = { onShare: noop, onVerify: noop, onDetails: noop }
const render = (ids: string[] = []): string =>
  renderToStaticMarkup(
    <PlanTable
      rows={SAMPLE_DELIVERABLES}
      lags={DEFAULT_LAGS}
      pickup={DEFAULT_PICKUP}
      page={1}
      onPage={noop}
      selection={selection(ids)}
      actions={actions}
    />,
  )

describe('PlanTable (clean view)', () => {
  it('shows one compact row per deliverable with its columns', () => {
    const html = render()
    for (const head of [
      'Deliverable',
      'Pillar',
      'Owner',
      'Shared',
      'Live',
      'Impact',
      'Status',
      'Action',
    ]) {
      expect(html).toContain(`>${head}<`)
    }
    expect(html.match(/<tr class="border-t/g)).toHaveLength(5)
    expect(html).toContain('Nov 18 (16d)')
    expect(html).toContain('Est. Nov 30')
  })

  it('shows statuses as pills and the right action per row', () => {
    const html = render()
    expect(html).toContain('>Impact Verified<')
    expect(html).toContain('>Share<')
    expect(html.match(/>Verify</g)).toHaveLength(2)
  })

  it('tints selected rows and shows the bulk bar with what it can do', () => {
    const html = render(['sample-2', 'sample-5'])
    expect(html).toContain('shadow-[inset_3px_0_0_#e04a3d]')
    expect(html).toContain('2 Selected')
    expect(html).toMatch(/Share(<!-- -->)? 1/)
    expect(html).toMatch(/Verify(<!-- -->)? 1/)
  })

  it('has no pager for a single page, and says so when empty', () => {
    expect(render()).not.toContain('aria-label="Pages"')
    const empty = renderToStaticMarkup(
      <PlanTable
        rows={[]}
        lags={DEFAULT_LAGS}
        pickup={DEFAULT_PICKUP}
        page={1}
        onPage={noop}
        selection={selection([])}
        actions={actions}
      />,
    )
    expect(empty).toContain('No deliverables in this view.')
  })
})

describe('LagStrip', () => {
  it('puts the lags and the awaiting count in one card', () => {
    const html = renderToStaticMarkup(
      <LagStrip
        summary={learnedLags(SAMPLE_DELIVERABLES)}
        awaiting={2}
        onAwaitingClick={noop}
        simulating={false}
      />,
    )
    expect(html).toContain('>16d<')
    expect(html).toContain('default estimate')
    expect(html).toContain('2 items')
  })
})

describe('valid markup', () => {
  it('never nests a button inside a button (hydration error)', () => {
    const html = renderToStaticMarkup(
      <LagStrip
        summary={learnedLags(SAMPLE_DELIVERABLES)}
        awaiting={2}
        onAwaitingClick={noop}
        simulating={false}
      />,
    )
    expect(html).not.toMatch(/<button[^>]*>(?:(?!<\/button>)[\s\S])*<button/)
  })
})
