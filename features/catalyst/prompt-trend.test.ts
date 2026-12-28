import { describe, expect, it } from 'vitest'

import type { TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import type { Citation, PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import {
  buildTrend,
  citationCount,
  dayKey,
  latestPerEngine,
  niceTicks,
  trendHeadline,
} from '@/features/catalyst/prompt-trend'

const BRANDS: TrackedBrand[] = [
  { name: 'Zerodha', domain: 'zerodha.com', isBrand: true },
  { name: 'Groww', domain: 'groww.in', isBrand: false },
]

function cite(domain: string, isBrand = false): Citation {
  return {
    url: `https://${domain}/a`,
    domain,
    isBrand,
    isCompetitor: false,
    title: '',
    snippet: '',
    position: 0,
  }
}

function answer(
  id: number,
  [engine, checkedAt]: [string, string],
  extra: Partial<PromptEngineResult> = {},
): PromptEngineResult {
  return {
    id,
    engine,
    engineLabel: engine,
    mentioned: false,
    sentiment: '',
    position: null,
    snippet: '',
    checkedAt,
    confidence: null,
    citations: [],
    brandCited: false,
    ...extra,
  }
}

describe('prompt trend', () => {
  it('counts every mention and every link per day, per brand', () => {
    const a = answer(1, ['chatgpt', '2026-12-25T10:00:00'], {
      mentioned: true,
      brandCited: true,
      citations: [cite('zerodha.com', true), cite('zerodha.com', true), cite('groww.in')],
    })
    const b = answer(2, ['gemini', '2026-12-25T11:00:00'], { citations: [cite('www.groww.in')] })
    const texts = new Map([
      [1, 'Zerodha is good. Zerodha Kite is simple. Groww is fine.'],
      [2, 'Groww and Groww again.'],
    ])
    const [day] = buildTrend([a, b], texts, BRANDS)
    expect(day?.mentions).toEqual([2, 3])
    expect(day?.citations).toEqual([2, 2])
    expect(day?.answers).toHaveLength(2)
  })

  it('keeps only the latest answer per engine on a day', () => {
    const early = answer(1, ['chatgpt', '2026-12-25T08:00:00'])
    const late = answer(2, ['chatgpt', '2026-12-25T18:00:00'])
    expect(latestPerEngine([early, late]).map(r => r.id)).toEqual([2])
    const texts = new Map([
      [1, 'Groww'],
      [2, 'Groww Groww'],
    ])
    expect(buildTrend([early, late], texts, BRANDS)[0]?.mentions).toEqual([0, 2])
  })

  it('orders days oldest first and engines in the fixed order', () => {
    const trend = buildTrend(
      [
        answer(1, ['claude', '2026-12-25T09:00:00']),
        answer(2, ['chatgpt', '2026-12-25T09:00:00']),
        answer(3, ['chatgpt', '2026-12-18T09:00:00']),
      ],
      new Map(),
      BRANDS,
    )
    expect(trend.map(p => p.key)).toEqual(['2026-12-18', '2026-12-25'])
    expect(trend[1]?.answers.map(r => r.engine)).toEqual(['chatgpt', 'claude'])
  })

  it('counts links on subdomains of a brand site', () => {
    const r = answer(1, ['chatgpt', '2026-12-25T09:00:00'], {
      citations: [cite('blog.groww.in'), cite('notgroww.in')],
    })
    expect(citationCount(r, BRANDS[1] as TrackedBrand)).toBe(1)
  })

  it('reads a local day and rejects bad times', () => {
    expect(dayKey('2026-12-25T23:30:00')).toBe('2026-12-25')
    expect(dayKey('')).toBe('')
    expect(dayKey('soon')).toBe('')
  })

  it('picks round gridlines', () => {
    expect(niceTicks(12)).toEqual([0, 3, 6, 9, 12])
    expect(niceTicks(5)).toEqual([0, 2, 4, 6])
    expect(niceTicks(0)).toEqual([0, 1])
  })

  it('heads each chart with your latest number and the change since the day before', () => {
    const early = answer(1, ['chatgpt', '2026-12-18T10:00:00'], { mentioned: true })
    const a = answer(2, ['chatgpt', '2026-12-25T10:00:00'], {
      mentioned: true,
      citations: [cite('zerodha.com', true)],
    })
    const b = answer(3, ['gemini', '2026-12-25T10:00:00'])
    const texts = new Map([
      [1, 'Zerodha is good.'],
      [2, 'Zerodha is good. Zerodha is cheap.'],
      [3, 'Groww is fine.'],
    ])
    const points = buildTrend([early, a, b], texts, BRANDS)
    expect(trendHeadline(points, BRANDS, 'mentions')).toMatchObject({
      count: 2,
      inAnswers: 1,
      answers: 2,
      change: 1,
    })
    expect(trendHeadline(points, BRANDS, 'citations')).toMatchObject({ count: 1, inAnswers: 1 })
    expect(trendHeadline(points.slice(1), BRANDS, 'mentions')?.change).toBeNull()
    expect(trendHeadline([], BRANDS, 'mentions')).toBeNull()
  })
})
