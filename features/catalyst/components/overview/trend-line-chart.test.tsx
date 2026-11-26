import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { linePath, TrendLineChart } from '@/features/catalyst/components/overview/TrendLineChart'
import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

const SERIES: PlayerSeries[] = [
  {
    key: 'you',
    label: 'Signalor',
    domain: 'signalor.ai',
    color: '#4F8EF7',
    points: [10, 20, 30],
    isBrand: true,
  },
  {
    key: 'peec ai',
    label: 'Peec AI',
    domain: '',
    color: '#F06BAA',
    points: [25, 24, 26],
    isBrand: false,
  },
]
const LABELS = ['10 Nov', '17 Nov', '24 Nov']

describe('TrendLineChart', () => {
  const html = renderToStaticMarkup(
    <TrendLineChart
      series={SERIES}
      labels={LABELS}
      width={480}
      height={300}
      max={40}
      label="Trend"
    />,
  )

  it('draws one line per brand, yours on top and thicker', () => {
    const paths = [
      ...html.matchAll(/<path d="[^"]+"[^>]*stroke="([^"]+)"[^>]*stroke-width="([^"]+)"/g),
    ]
    expect(paths.map(p => p[1])).toEqual(['#F06BAA', '#4F8EF7'])
    expect(paths[1]?.[2]).toBe('2')
  })

  it('highlights the latest analysis by default: a dot per line and the date in a pill', () => {
    expect(html.match(/<circle/g)).toHaveLength(2)
    expect(html).toContain('24 Nov')
    expect(html).toContain('fill="#18181b"')
  })

  it('pins each brand logo and value on its line instead of a dark tooltip', () => {
    expect(html).toContain('favicons?domain=signalor.ai')
    expect(html).toContain('>30%<')
    expect(html).not.toContain('bg-neutral-900')
    expect(html).toContain('24 Nov: Signalor 30%, Peec AI 26%')
  })

  it('fills under each line in its colour, fading to the baseline', () => {
    expect(html.match(/<linearGradient/g)).toHaveLength(2)
    expect(html).toContain('stop-color="#4F8EF7" stop-opacity="0.22"')
    // Every fill points at a gradient id that exists and is safe in url(#...).
    const refs = [...html.matchAll(/fill="url\(#([^)]+)\)"/g)].map(m => m[1])
    expect(refs).toHaveLength(2)
    for (const ref of refs) {
      expect(ref).toMatch(/^[a-zA-Z0-9_-]+$/)
      expect(html).toContain(`id="${ref}"`)
    }
  })

  it('curves through every point without overshooting, higher values higher', () => {
    const frame = { width: 480, height: 300, max: 40, count: 2 }
    const d = linePath([0, 40], frame)
    const ys = [...d.matchAll(/,(-?[\d.]+)/g)].map(m => Number(m[1]))
    const [low, high] = [Math.max(...ys), Math.min(...ys)]
    expect(ys[0]).toBe(low)
    expect(ys.at(-1)).toBe(high)
    expect(ys.every(y => y >= high && y <= low)).toBe(true)
  })
})
