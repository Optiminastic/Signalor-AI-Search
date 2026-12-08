import { describe, expect, it } from 'vitest'

import { overviewColor } from '@/features/catalyst/constants'
import {
  aiSessions,
  analysisLabels,
  brandSentiment,
  brandVisibility,
  leaderboard,
  niceMax,
  percentChange,
  pointsChange,
  rowVisibility,
  shareOfVoice,
  trendSeries,
} from '@/features/catalyst/overview-metrics'
import type { VisibilityMatrix } from '@/lib/api/prompts'

function row(
  name: string,
  cells: Record<string, number>,
  isBrand = false,
): VisibilityMatrix['rows'][number] {
  return { name, domain: `${name.toLowerCase()}.com`, is_brand: isBrand, cells }
}

function matrix(rows: VisibilityMatrix['rows']): VisibilityMatrix {
  return { engines: ['chatgpt', 'claude'], rows }
}

const BRAND_ROW = row('Brand', { chatgpt: 40, claude: 20 }, true)
const RUN = matrix([
  BRAND_ROW,
  row('Rival', { chatgpt: 60, claude: 60 }),
  row('Other', { chatgpt: 0, claude: 0 }),
])

describe('visibility from the matrix', () => {
  it('averages a player across engines', () => {
    expect(rowVisibility(BRAND_ROW)).toBe(30)
  })

  it('treats a player with no engine cells as 0', () => {
    expect(rowVisibility(row('Empty', {}))).toBe(0)
  })

  it('reads the brand row, or null without one', () => {
    expect(brandVisibility(RUN)).toBe(30)
    expect(brandVisibility(matrix([row('Rival', { chatgpt: 10 })]))).toBeNull()
    expect(brandVisibility(undefined)).toBeNull()
  })
})

describe('shareOfVoice', () => {
  it('is the brand share of all players mentions', () => {
    expect(shareOfVoice(RUN)).toBeCloseTo(33.33, 1) // 30 / (30 + 60 + 0)
  })

  it('is 100 when the brand is the only player mentioned', () => {
    expect(shareOfVoice(matrix([row('Brand', { chatgpt: 50 }, true)]))).toBe(100)
  })

  it('is null when nobody is mentioned', () => {
    expect(
      shareOfVoice(matrix([row('Brand', { chatgpt: 0 }, true), row('Rival', { chatgpt: 0 })])),
    ).toBeNull()
  })
})

describe('brandSentiment', () => {
  it('reads the brand row', () => {
    expect(
      brandSentiment([
        { is_you: false, sentiment: 90 },
        { is_you: true, sentiment: 72 },
      ]),
    ).toBe(72)
  })

  it('is null when no answer mentions the brand', () => {
    expect(brandSentiment([{ is_you: true }])).toBeNull()
    expect(brandSentiment([])).toBeNull()
  })
})

describe('aiSessions', () => {
  it('counts AI answer engines and skips search and direct', () => {
    const sources = [
      { source: 'chatgpt.com', sessions: 12 },
      { source: 'perplexity.ai', sessions: 3 },
      { source: 'google', sessions: 500 },
      { source: 'bing', sessions: 40 },
      { source: '(direct)', sessions: 90 },
    ]
    expect(aiSessions(sources)).toBe(15)
  })
})

describe('changes', () => {
  it('reports points and percent changes to one decimal', () => {
    expect(pointsChange(33.26, 30)).toBe(3.3)
    expect(percentChange(30, 20)).toBe(50)
  })

  it('hides the change when there is nothing to compare with', () => {
    expect(pointsChange(30, null)).toBeNull()
    expect(pointsChange(null, 30)).toBeNull()
    expect(percentChange(5, 0)).toBeNull()
  })
})

describe('trendSeries', () => {
  const older = matrix([
    row('Brand', { chatgpt: 20, claude: 20 }, true),
    row('Rival', { chatgpt: 50, claude: 50 }),
  ])

  it('puts the brand first, then competitors by latest visibility, coloured in that order', () => {
    const series = trendSeries([older, RUN])
    expect(series.map(s => s.label)).toEqual(['Brand', 'Rival'])
    expect(series[0]).toMatchObject({ color: overviewColor(0), isBrand: true, points: [20, 30] })
    expect(series[1]).toMatchObject({ color: overviewColor(1), points: [50, 60] })
  })

  it('leaves out a player missing from any run instead of inventing values', () => {
    expect(trendSeries([older, RUN]).some(s => s.label === 'Other')).toBe(false)
  })

  it('caps the number of competitors', () => {
    const many = matrix([
      row('Brand', { chatgpt: 1 }, true),
      ...['A', 'B', 'C', 'D', 'E', 'F'].map((n, i) => row(n, { chatgpt: 10 + i })),
    ])
    const series = trendSeries([many], 4)
    expect(series.filter(s => !s.isBrand).map(s => s.label)).toEqual(['F', 'E', 'D', 'C'])
  })

  it('gives the brand and four competitors five different colours', () => {
    const many = matrix([
      row('Brand', { chatgpt: 1 }, true),
      ...['A', 'B', 'C', 'D'].map((n, i) => row(n, { chatgpt: 10 + i })),
    ])
    expect(new Set(trendSeries([many]).map(s => s.color)).size).toBe(5)
  })

  it('is empty without runs', () => {
    expect(trendSeries([])).toEqual([])
  })
})

describe('niceMax', () => {
  it('fits the axis to small values with a little headroom', () => {
    expect(niceMax([{ points: [0, 4.2] }, { points: [7.5, 0] }])).toBe(20)
    expect(niceMax([{ points: [3] }])).toBe(4)
  })

  it('keeps the 0-100 axis for large values and empty charts get the smallest axis', () => {
    expect(niceMax([{ points: [95] }])).toBe(100)
    expect(niceMax([])).toBe(4)
  })

  it('raises the axis above 100 for stacks, so no segment is cut off', () => {
    // Vercel 83 + Netlify 42 + Fly.io 25 + Render 21 + Cloudflare Workers 21 = 192
    expect(niceMax([{ points: [192] }])).toBe(300)
    expect(niceMax([{ points: [101] }])).toBe(120)
    expect(niceMax([{ points: [700] }])).toBe(800)
  })
})

describe('analysisLabels', () => {
  it('uses the date alone when every analysis is on a different day', () => {
    const labels = analysisLabels(['2026-11-05T10:00:00Z', '2026-11-12T10:00:00Z'])
    expect(new Set(labels).size).toBe(2)
    expect(labels.every(l => !/\d{1,2}:\d{2}/.test(l))).toBe(true)
  })

  it('adds the time when two analyses share a day, so no two labels read alike', () => {
    const labels = analysisLabels(['2026-11-12T09:15:00Z', '2026-11-12T14:40:00Z'])
    expect(labels[0]).not.toBe(labels[1])
    expect(labels.every(l => /\d{1,2}:\d{2}/.test(l))).toBe(true)
  })
})

describe('leaderboard', () => {
  const before = matrix([
    row('Brand', { chatgpt: 20, claude: 20 }, true),
    row('Rival', { chatgpt: 50, claude: 50 }),
  ])

  it('ranks everyone in the latest analysis with their previous value', () => {
    const series = trendSeries([before, RUN])
    const board = leaderboard(RUN, before, series)
    expect(board.map(e => e.name)).toEqual(['Rival', 'Brand', 'Other'])
    expect(board[1]).toMatchObject({
      isBrand: true,
      value: 30,
      previous: 20,
      color: overviewColor(0),
    })
  })

  it('marks brands missing from the analysis before as new, and colours undrawn ones neutral', () => {
    const board = leaderboard(RUN, before, trendSeries([before, RUN]))
    const other = board.find(e => e.name === 'Other')
    expect(other?.previous).toBeNull()
    expect(other?.color).toBe('#a1a1aa')
  })

  it('is empty without an analysis', () => {
    expect(leaderboard(undefined, undefined, [])).toEqual([])
  })
})
