import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  indexAtFraction,
  PAD_L,
  PAD_R,
  ticksFor,
  yOf,
} from '@/features/catalyst/components/insights/chart-geometry'
import { ReadoutPanel } from '@/features/catalyst/components/insights/ChartReadout'
import { MultiLineChart } from '@/features/catalyst/components/insights/MultiLineChart'

const SERIES = [
  { key: 'brand', label: 'Brand', color: '#e04a3d', points: [20, 30] },
  { key: 'rival', label: 'Rival', color: '#111827', points: [50, 60] },
]
const WIDTH = 680

describe('indexAtFraction', () => {
  it('maps the pointer to the nearest data point', () => {
    expect(indexAtFraction(PAD_L / WIDTH, 5, WIDTH)).toBe(0)
    expect(indexAtFraction((WIDTH - PAD_R) / WIDTH, 5, WIDTH)).toBe(4)
    expect(indexAtFraction(0.5, 5, WIDTH)).toBe(2)
  })

  it('clamps outside the plot and handles a single point', () => {
    expect(indexAtFraction(-1, 5, WIDTH)).toBe(0)
    expect(indexAtFraction(2, 5, WIDTH)).toBe(4)
    expect(indexAtFraction(0.7, 1, WIDTH)).toBe(0)
  })
})

describe('ReadoutPanel', () => {
  it('lists the date and every series value at the point', () => {
    const html = renderToStaticMarkup(
      <ReadoutPanel index={1} count={2} label="Nov 24" series={SERIES} width={WIDTH} />,
    )
    expect(html).toContain('Nov 24')
    expect(html).toContain('Brand')
    expect(html).toContain('30%')
    expect(html).toContain('60%')
    expect(html).toContain('aria-live="polite"')
  })

  it('flips to the left near the right edge so it stays inside the chart', () => {
    const right = renderToStaticMarkup(
      <ReadoutPanel index={1} count={2} label="" series={SERIES} width={WIDTH} />,
    )
    const left = renderToStaticMarkup(
      <ReadoutPanel index={0} count={2} label="" series={SERIES} width={WIDTH} />,
    )
    expect(right).toContain('calc(-100% - 10px)')
    expect(left).not.toContain('calc(-100% - 10px)')
  })
})

describe('MultiLineChart readout option', () => {
  it('is focusable with an accessible name when the readout is on', () => {
    const html = renderToStaticMarkup(
      <MultiLineChart
        series={SERIES}
        xLabels={['Nov 17', 'Nov 24']}
        readout
        label="Visibility vs competitors"
      />,
    )
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('Visibility vs competitors. Use the left and right arrow keys')
  })

  it('leaves existing charts unchanged when the readout is off', () => {
    const html = renderToStaticMarkup(
      <MultiLineChart series={SERIES} xLabels={['Nov 17', 'Nov 24']} />,
    )
    expect(html).not.toContain('tabindex')
    expect(html).not.toContain('role="group"')
  })
})

describe('axis scaling', () => {
  it('spaces five gridlines from 0 to the chosen max', () => {
    expect(ticksFor(20)).toEqual([0, 5, 10, 15, 20])
  })

  it('draws the max on the top gridline and clamps values above it', () => {
    expect(yOf(20, 180, 20)).toBe(yOf(100, 180))
    expect(yOf(50, 180, 20)).toBe(yOf(20, 180, 20))
  })

  it('labels the axis with the scaled ticks when yMax is set', () => {
    const html = renderToStaticMarkup(
      <MultiLineChart series={SERIES} xLabels={['a', 'b']} yMax={80} />,
    )
    expect(html).toContain('>60<')
    expect(html).not.toContain('>75<')
  })
})

describe('x labels', () => {
  it('aligns the first and last labels to the edges so neither is clipped', () => {
    const html = renderToStaticMarkup(
      <MultiLineChart series={SERIES} xLabels={['Nov 5', 'Nov 12']} />,
    )
    expect(html).toMatch(/text-anchor="start"[^>]*>Nov 5</)
    expect(html).toMatch(/text-anchor="end"[^>]*>Nov 12</)
  })
})
