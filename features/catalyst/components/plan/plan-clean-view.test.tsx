import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { PlanTable, type TableSelection } from '@/features/catalyst/components/plan/PlanTable'
import { MASTER_SOW } from '@/features/catalyst/plan/master-sow-data'
import { DEFAULT_LAGS, DEFAULT_PICKUP } from '@/features/catalyst/plan/plan-forecast'
import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'
import { indexActivities } from '@/features/catalyst/plan/sow-line'

// The saved quantity and SLA edits come from the API; here the template's own values stand in.
vi.mock('@/hooks/useSowActivities', () => ({
  useSowActivities: () => indexActivities(MASTER_SOW),
}))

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
      'Monthly qty',
      'Prep SLA',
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

  it('shows the quantity and SLA of an SOW activity, and a dash for any other deliverable', () => {
    const activity = MASTER_SOW[0]
    const [other, ...rest] = SAMPLE_DELIVERABLES
    const html = renderToStaticMarkup(
      <PlanTable
        rows={[{ ...other, title: `${activity.id} · ${activity.activity}` }, ...rest.slice(0, 1)]}
        lags={DEFAULT_LAGS}
        pickup={DEFAULT_PICKUP}
        page={1}
        onPage={noop}
        selection={selection([])}
        actions={actions}
      />,
    )
    expect(html).toContain(activity.qty)
    expect(html).toContain(activity.sla)
    expect(html).toContain('>-</td>')
  })
})
