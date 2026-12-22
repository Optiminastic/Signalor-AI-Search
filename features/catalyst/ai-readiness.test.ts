import { describe, expect, it } from 'vitest'

import { botAccess, fixText, partPercent, readinessColor } from '@/features/catalyst/ai-readiness'
import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'
import { aiReadinessSchema } from '@/lib/api/siteAuditGeo'

const bot = (
  o: Partial<{ status: number | null; blocked: boolean; challenge: boolean }>,
): {
  bot: string
  status: number | null
  blocked: boolean
  challenge: boolean
} => ({ bot: 'GPTBot', status: 200, blocked: false, challenge: false, ...o })

describe('ai-readiness', () => {
  it('reads each live bot fetch as gets the page, bot challenge or blocked', () => {
    expect(botAccess(bot({}))).toBe('ok')
    expect(botAccess(bot({ challenge: true }))).toBe('challenge')
    expect(botAccess(bot({ blocked: true, challenge: true }))).toBe('blocked')
    expect(botAccess(bot({ status: 403 }))).toBe('blocked')
    expect(botAccess(bot({ status: 301 }))).toBe('redirect')
  })

  it('turns part points into a share and colours scores', () => {
    expect(partPercent(5, 6)).toBe(83)
    expect(partPercent(-3, 12)).toBe(0)
    expect(partPercent(1, 0)).toBe(0)
    expect([readinessColor(78), readinessColor(55), readinessColor(20)]).toEqual([
      GREEN,
      YELLOW,
      NEG,
    ])
  })

  it('drops the trailing doc link from a fix', () => {
    expect(fixText('Add a publication date — https://developers.google.com/x')).toBe(
      'Add a publication date',
    )
    expect(fixText('Add Organization schema')).toBe('Add Organization schema')
  })

  it('parses the API shape with missing optional lists', () => {
    const d = aiReadinessSchema.parse({
      score: 78,
      band: 'good',
      parts: [{ key: 'robots', points: 14, max: 14 }],
      bots: [{ bot: 'GPTBot', status: 200, blocked: false, challenge: false }],
      robots: { found: true },
      llms_txt: { found: false },
      recommendations: [],
    })
    expect(d.robots.bots_blocked).toEqual([])
    expect(d.llms_txt.validation_warnings).toEqual([])
    expect(d.penalty).toEqual({ points: 0, reasons: [] })
  })
})
