import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { MasterSowControls } from '@/features/catalyst/components/plan/MasterSowControls'
import type { ToolbarSelectProps } from '@/features/catalyst/components/ToolbarSelect'
import type { MasterSow } from '@/hooks/useMasterSow'

/** The themed list only exists once opened, so a plain one shows what the dropdown is given. */
vi.mock('@/features/catalyst/components/ToolbarSelect', () => ({
  ToolbarSelect: ({ label, value, options }: ToolbarSelectProps<string>): JSX.Element => (
    <select aria-label={label} value={value} onChange={() => undefined}>
      {options.map(o => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  ),
}))

const noop = vi.fn()
const COUNTS = { all: 30, seo: 10, aeo: 8, geo: 8, local: 4 }

function fakeSow(overrides: Partial<MasterSow> = {}): MasterSow {
  return {
    all: [],
    rows: [],
    counts: COUNTS,
    filter: { pillar: 'all', week: null, includeLocal: true },
    setFilter: noop,
    tier: 'growth',
    setTier: noop,
    ...overrides,
  } as unknown as MasterSow
}

/** The <select> with this accessible name, as markup. */
function selectOf(html: string, label: string): string {
  const match = html.match(new RegExp(`<select[^>]*aria-label="${label}"[^>]*>[\\s\\S]*?</select>`))
  return match?.[0] ?? ''
}

describe('MasterSowControls', () => {
  const html = renderToStaticMarkup(<MasterSowControls sow={fakeSow()} />)

  it('picks the site size tier from a dropdown, not a row of pills', () => {
    const tier = selectOf(html, 'Site size tier')
    expect(tier).toContain('Starter (&lt;50p)')
    expect(tier).toContain('Growth (50–500p)')
    expect(tier).toContain('Enterprise (500+p)')
    expect(tier).toMatch(/<option[^>]*value="growth"[^>]*selected/)
  })

  it('picks the sprint week from a dropdown, with all weeks first', () => {
    const week = selectOf(html, 'Sprint week')
    const labels = [...week.matchAll(/<option[^>]*>([^<]*)<\/option>/g)].map(m => m[1])
    expect(labels).toEqual(['All weeks', 'Week 1', 'Week 2', 'Week 3', 'Week 4'])
    expect(week).toMatch(/<option[^>]*value="all"[^>]*selected/)
  })

  it('shows the chosen week selected', () => {
    const picked = renderToStaticMarkup(
      <MasterSowControls
        sow={fakeSow({ filter: { pillar: 'all', week: 3, includeLocal: true } })}
      />,
    )
    expect(selectOf(picked, 'Sprint week')).toMatch(/<option[^>]*value="3"[^>]*selected/)
  })

  it('keeps the Local SEO Pack switch and the pillar filter', () => {
    expect(html).toContain('Include Local SEO Pack (0)')
    expect(html).toContain('Pillar')
  })
})
