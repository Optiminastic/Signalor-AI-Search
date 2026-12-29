import { describe, expect, it } from 'vitest'

import { botEngines, enginesLine, overviewEngines } from '@/features/catalyst/bot-engines'
import { MAIN_PILLARS, mainPillars } from '@/features/catalyst/pillar-groups'
import type { GeoBot, GeoPillar } from '@/lib/api/geo-pillars'

const part = (key: string, max: number, score: number | null): GeoPillar => ({
  key,
  label: key,
  max,
  score,
  points: null,
  reason: score === null ? 'No dates found.' : '',
  checks: [],
})
const bot = (name: string, engine: string, extra: Partial<GeoBot> = {}): GeoBot => ({
  bot: name,
  engine,
  access: 'ok',
  status: 200,
  allowed: true,
  ...extra,
})

describe('the six main pillars', () => {
  it('weighs the parts by their points and leaves unmeasured ones out', () => {
    const [content] = mainPillars([
      part('content_authority', 15, 60),
      part('semantic', 10, 40),
      part('freshness', 5, null),
    ])
    expect(content?.score).toBe(52)
    expect(content?.parts).toHaveLength(3)
    expect(content?.reason).toBe('')
  })

  it('never turns an unmeasured pillar into 0', () => {
    const [trust] = mainPillars([part('eeat', 10, null)])
    expect(trust).toMatchObject({ score: null, reason: 'No dates found.' })
  })

  it('holds each part once and keeps a new one visible', () => {
    const keys = MAIN_PILLARS.flatMap(g => g.parts)
    expect([MAIN_PILLARS.length, new Set(keys).size, keys.length]).toEqual([6, 10, 10])
    expect(mainPillars([part('new_one', 5, 10)]).map(p => p.key)).toEqual(['new_one'])
  })
})

describe('AI bots by engine', () => {
  const bots = [
    bot('Bingbot', 'Bing'),
    bot('GPTBot', 'ChatGPT'),
    bot('ChatGPT-User', 'ChatGPT', { allowed: false }),
    bot('ClaudeBot', 'Claude', { access: 'unknown' }),
  ]

  it('shows ChatGPT once and says how many of its bots are out', () => {
    const engines = botEngines(bots)
    expect(engines.map(e => e.engine)).toEqual(['ChatGPT', 'Claude', 'Bing'])
    expect(engines[0]?.state.label).toBe('1 of 2 can’t get in')
    expect(engines[1]).toMatchObject({ known: false, getsIn: false })
    expect(enginesLine(engines)).toBe('1 of 2 AI services get in')
  })

  it('names another engine on the Overview only when it is blocked', () => {
    expect(overviewEngines(botEngines(bots)).more).toBe(1)
    const blocked = botEngines([bot('Bingbot', 'Bing', { access: 'blocked' })])
    expect(overviewEngines(blocked).shown.map(e => e.engine)).toEqual(['Bing'])
  })
})
