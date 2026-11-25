import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { formatKpi, KpiTile } from '@/features/catalyst/components/overview/KpiTile'
import type { Kpi } from '@/hooks/useOverviewKpis'

const BASE: Kpi = {
  key: 'visibility',
  label: 'AI visibility',
  help: 'Share of AI answers that name you.',
  value: 38,
  unit: '%',
  change: { value: 3.2, unit: 'pts' },
  state: 'ready',
}

function render(kpi: Partial<Kpi>): string {
  return renderToStaticMarkup(
    <KpiTile kpi={{ ...BASE, ...kpi }} integrationsHref="/dashboard/x/integrations" />,
  )
}

describe('KpiTile', () => {
  it('shows the label, value, unit and the change in points', () => {
    const html = render({})
    expect(html).toContain('AI visibility')
    expect(html).toContain('>38<')
    expect(html).toContain('%</span>')
    expect(html).toContain('3.2 pts')
  })

  it('shows a drop as a negative change and a percent change for traffic', () => {
    expect(render({ change: { value: -12.5, unit: '%' } })).toContain('12.5%')
  })

  it('hides the change when there is nothing to compare with', () => {
    const html = render({ change: null })
    expect(html).not.toContain('pts')
    expect(html).not.toContain('No change')
  })

  it('says "No change" when the value is the same as last time', () => {
    expect(render({ change: { value: 0, unit: 'pts' } })).toContain('No change')
  })

  it('links to integrations when Google Analytics is not connected', () => {
    const html = render({ key: 'traffic', state: 'connect', value: null, change: null })
    expect(html).toContain('Connect Google Analytics')
    expect(html).toContain('href="/dashboard/x/integrations"')
  })

  it('says "No data yet" instead of a made-up zero', () => {
    expect(render({ state: 'empty', value: null, change: null })).toContain('No data yet')
  })

  it('shows a placeholder while loading', () => {
    const html = render({ state: 'loading', value: null, change: null })
    expect(html).toContain('animate-pulse')
    expect(html).not.toContain('>38<')
  })

  it('keeps the explanation available to screen readers', () => {
    expect(render({})).toContain('class="sr-only">Share of AI answers that name you.')
  })
})

describe('formatKpi', () => {
  it('rounds percentages, keeping one decimal below 10', () => {
    expect(formatKpi(38.4, '%')).toBe('38')
    expect(formatKpi(4.25, '%')).toBe('4.3')
    expect(formatKpi(4, '%')).toBe('4')
  })

  it('formats counts with thousands separators', () => {
    expect(formatKpi(1234.4, '')).toBe(new Intl.NumberFormat().format(1234))
  })
})
