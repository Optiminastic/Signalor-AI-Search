import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { formatChange, formatKpi, KpiTile } from '@/features/catalyst/components/overview/KpiTile'
import type { Kpi } from '@/hooks/useOverviewKpis'

const BASE: Kpi = {
  key: 'visibility',
  label: 'AI visibility',
  help: 'Share of AI answers that name you.',
  color: '#4F8EF7',
  value: 38,
  previous: 34.8,
  unit: '%',
  changeUnit: 'pts',
  comparedWith: 'vs last analysis',
  state: 'ready',
}

function render(kpi: Partial<Kpi>): string {
  return renderToStaticMarkup(
    <KpiTile kpi={{ ...BASE, ...kpi }} integrationsHref="/dashboard/x/integrations" />,
  )
}

describe('KpiTile', () => {
  it('shows the label, the value and both changes, like the design', () => {
    const html = render({})
    expect(html).toContain('AI visibility')
    expect(html).toContain('>38%<')
    expect(html).toContain('>+9.2%<') // relative: 38 vs 34.8
    expect(html).toContain('3.2 pts')
    expect(html).toContain('vs last analysis')
  })

  it('colours a drop red and says how much in absolute terms', () => {
    const html = render({ value: 30, previous: 40 })
    expect(html).toContain('>-25%<')
    expect(html).toContain('10 pts')
    expect(html).toContain('#c13b2f')
  })

  it('says there is no earlier data instead of inventing a change', () => {
    const html = render({ previous: null })
    expect(html).toContain('No earlier data')
    expect(html).not.toContain('pts')
  })

  it('reports an unchanged value plainly', () => {
    expect(render({ previous: 38 })).toContain('No change')
  })

  it('links to integrations when Google Analytics is not connected', () => {
    const html = render({ key: 'traffic', state: 'connect', value: null, previous: null })
    expect(html).toContain('Connect Google Analytics')
    expect(html).toContain('href="/dashboard/x/integrations"')
    expect(html).toContain('Needs Google Analytics')
  })

  it('says "No data yet" instead of a made-up zero, and pulses while loading', () => {
    expect(render({ state: 'empty', value: null, previous: null })).toContain('No data yet')
    expect(render({ state: 'loading', value: null, previous: null })).toContain('animate-pulse')
  })

  it('explains the number in an accessible tooltip and shows the accent colour', () => {
    const html = render({})
    expect(html).toContain('role="tooltip"')
    expect(html).toContain('Share of AI answers that name you.')
    expect(html).toContain('background-color:#4F8EF7')
  })
})

describe('formatting', () => {
  it('rounds percentages, keeping one decimal below 10, and groups visits', () => {
    expect(formatKpi(38.4, '%')).toBe('38')
    expect(formatKpi(4.25, '%')).toBe('4.3')
    expect(formatKpi(1234.4, '')).toBe(new Intl.NumberFormat().format(1234))
  })

  it('keeps one decimal when asked, so a share matches the leaderboard row', () => {
    expect(formatKpi(27.9, '%', { decimal: true })).toBe('27.9')
    expect(formatKpi(47.5, '%', { decimal: true })).toBe('47.5')
    expect(formatKpi(50, '%', { decimal: true })).toBe('50')
    expect(formatKpi(5.04, '%', { decimal: true })).toBe('5')
  })

  it('writes the absolute change in points or visits, without a sign', () => {
    expect(formatChange(-3.24, 'pts')).toBe('3.2 pts')
    expect(formatChange(1200, 'visits')).toBe(`${new Intl.NumberFormat().format(1200)} visits`)
  })
})

const SOURCE = {
  href: '/dashboard/x/visibility?tab=prompts',
  label: 'See the answers for each prompt',
  cta: 'See answers',
}

function renderWithSource(kpi: Partial<Kpi>): string {
  return renderToStaticMarkup(
    <KpiTile
      kpi={{ ...BASE, ...kpi }}
      integrationsHref="/dashboard/x/integrations"
      source={SOURCE}
    />,
  )
}

const linksTo = (html: string, href: string): number => html.split(`href="${href}"`).length - 1

describe('KpiTile source link', () => {
  it('shows a visible link in the footer to the page the number is counted from', () => {
    const html = renderWithSource({ value: 42, state: 'ready' })
    expect(html).toContain('>See answers<')
    expect(html).toContain('title="See the answers for each prompt"')
  })

  it('still links the number itself, without a second stop for keyboard users', () => {
    const html = renderWithSource({ value: 42, state: 'ready' })
    expect(linksTo(html, SOURCE.href)).toBe(2)
    expect(html).toContain('tabindex="-1"')
  })

  it('keeps the link when there is no number, so you can see why', () => {
    const html = renderWithSource({ value: null, previous: null, state: 'empty' })
    expect(html).toContain('No data yet')
    expect(html).toContain('>See answers<')
    // only the footer link: the empty value is not a link
    expect(linksTo(html, SOURCE.href)).toBe(1)
  })

  it('keeps the link on a measured zero', () => {
    const html = renderWithSource({ value: 0, previous: null, state: 'ready' })
    expect(html).toContain('>0%<')
    expect(html).toContain('>See answers<')
  })

  it('does not add a second link to the traffic tile that already says Connect', () => {
    const html = renderWithSource({ key: 'traffic', state: 'connect', value: null, previous: null })
    expect(html).toContain('Connect Google Analytics')
    expect(html).not.toContain('>See answers<')
    expect(linksTo(html, SOURCE.href)).toBe(0)
  })

  it('shows no link while the numbers load', () => {
    const html = renderWithSource({ state: 'loading', value: null, previous: null })
    expect(html).not.toContain('>See answers<')
  })

  it('has no footer link when the tile is given no source', () => {
    expect(render({})).not.toContain('See ')
  })
})
