import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ActionsTable } from '@/features/catalyst/components/outcomes/ActionsTable'
import { BacklinksTable } from '@/features/catalyst/components/outcomes/BacklinksTable'
import { OutcomeSummaryStrip } from '@/features/catalyst/components/outcomes/OutcomeSummaryStrip'
import { WindowsTable } from '@/features/catalyst/components/outcomes/WindowsTable'
import { SAMPLE_ACTIONS } from '@/features/catalyst/signals/signals-sample'
import { backlinkRows, summarize } from '@/features/catalyst/signals/signals-view-model'

const noop = (): void => undefined

describe('Outcomes', () => {
  it('summary strip shows totals and marks revenue as reported', () => {
    const html = renderToStaticMarkup(<OutcomeSummaryStrip summary={summarize(SAMPLE_ACTIONS)} />)
    expect(html).toContain('>£3,437<')
    expect(html).toContain('>reported<')
  })

  it('summary strip shows a dash, not zero, when nothing is measured', () => {
    const unmeasured = SAMPLE_ACTIONS.filter(a => a.traffic.visits === null)
    const html = renderToStaticMarkup(<OutcomeSummaryStrip summary={summarize(unmeasured)} />)
    expect(html).not.toContain('>0<')
    expect(html.match(/>-</g)?.length).toBe(4)
  })

  it('actions table has a row, chain and result per action, newest first', () => {
    const html = renderToStaticMarkup(<ActionsTable actions={SAMPLE_ACTIONS} onOpen={noop} />)
    expect(html.match(/<tr class="border-t/g)).toHaveLength(9)
    expect(html.indexOf('Carbon plate')).toBeLessThan(html.indexOf('Allow GPTBot'))
    expect(html).toContain('>Direct<')
    expect(html).toContain('visits: not measured yet')
  })

  it('backlinks table lists only backlinks with their revenue', () => {
    const html = renderToStaticMarkup(
      <BacklinksTable rows={backlinkRows(SAMPLE_ACTIONS)} onOpen={noop} />,
    )
    expect(html).toContain('runnersdigest.co.uk')
    expect(html).toContain('>£1,638<')
    expect(html).not.toContain('robots.txt')
  })

  it('windows table shows before and each window, dashes where not yet', () => {
    const first = SAMPLE_ACTIONS[0]
    const html = renderToStaticMarkup(<WindowsTable rows={first ? first.windows : []} />)
    for (const w of ['7d', '14d', '30d', '90d']) expect(html).toContain(`>${w}<`)
    expect(html).toContain('>388<')
    expect(html).toContain('>-<')
  })
})
