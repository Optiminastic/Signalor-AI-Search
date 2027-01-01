import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PhonePillarChecks } from '@/features/catalyst/components/phone/PhonePillarChecks'
import type { GeoPillar } from '@/lib/api/geo-pillars'

const part = (key: string, extra: Partial<GeoPillar> = {}): GeoPillar => ({
  key,
  label: `Part ${key}`,
  max: 10,
  score: 70,
  points: 7,
  reason: '',
  checks: [{ label: `Check ${key}`, value: 100, detail: '5 of 5 pages' }],
  ...extra,
})
const pillar = (parts: GeoPillar[]): Parameters<typeof PhonePillarChecks>[0]['pillar'] => ({
  key: 'p',
  label: 'Content quality',
  score: 70,
  reason: '',
  parts,
})

const html = (parts: GeoPillar[]): string =>
  renderToStaticMarkup(<PhonePillarChecks pillar={pillar(parts)} />)

describe('PhonePillarChecks', () => {
  it('keeps the parts closed, with their score or why there is none', () => {
    const missing = part('b', { score: null, checks: [], reason: 'No data right now.' })
    const out = html([part('a'), missing])
    expect(out.match(/aria-expanded="false"/g)).toHaveLength(2)
    expect(out.match(/hidden=""/g)).toHaveLength(2)
    expect(out).toContain('1 check')
    expect(out).toContain('Not measured')
    expect(out).toContain('No data right now.')
  })

  it('shows the checks of a pillar with one part straight away', () => {
    const out = html([part('a')])
    expect(out).not.toContain('<button')
    expect(out).toContain('5 of 5 pages')
  })
})
