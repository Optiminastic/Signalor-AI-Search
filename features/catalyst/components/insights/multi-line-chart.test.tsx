import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { MultiLineChart } from '@/features/catalyst/components/insights/MultiLineChart'

const SERIES = [{ key: 'a', label: 'A', color: '#000', points: [20, 30] }]

describe('MultiLineChart x labels', () => {
  it('aligns the first and last labels to the edges so neither is clipped', () => {
    const html = renderToStaticMarkup(
      <MultiLineChart series={SERIES} xLabels={['Nov 5', 'Nov 12']} />,
    )
    expect(html).toMatch(/text-anchor="start"[^>]*>Nov 5</)
    expect(html).toMatch(/text-anchor="end"[^>]*>Nov 12</)
  })

  it('centres a single label', () => {
    const html = renderToStaticMarkup(<MultiLineChart series={SERIES} xLabels={['Nov 5']} />)
    expect(html).toMatch(/text-anchor="middle"[^>]*>Nov 5</)
  })
})
