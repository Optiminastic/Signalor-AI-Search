import { describe, expect, it } from 'vitest'

import {
  botState,
  gapGroups,
  gapSummary,
  missingLine,
  placeOptions,
  robotsNote,
  scanNote,
  scoreNote,
} from '@/features/catalyst/geo-pillars'
import {
  geoPillarsSchema,
  type CitedPage,
  type GeoBot,
  type GeoPillars,
} from '@/lib/api/geo-pillars'

const bot = (extra: Partial<GeoBot> = {}): GeoBot => ({
  bot: 'GPTBot',
  engine: 'ChatGPT',
  access: 'ok',
  status: 200,
  allowed: true,
  ...extra,
})

const pillars = (extra: Partial<GeoPillars> = {}): GeoPillars =>
  geoPillarsSchema.parse({
    status: 'ready',
    value: 74.7,
    measured_points: 100,
    pillars: [],
    mentions: null,
    cited: null,
    bots: [],
    llms_txt: true,
    measured_at: null,
    ...extra,
  })

describe('geo pillars', () => {
  it('puts a robots.txt block before what the visit got', () => {
    expect(botState(bot({ allowed: false })).label).toBe('Blocked')
    expect(botState(bot()).label).toBe('Gets the page')
  })

  it('never calls an unchecked bot blocked', () => {
    expect(botState(bot({ access: 'unknown', status: 429 })).label).toBe('Not checked')
    expect(botState(bot({ access: 'rule_only', status: null })).label).toBe('Allowed')
    const unread = bot({ access: 'rule_only', status: null, allowed: null })
    expect(botState(unread).label).toBe('Not checked')
    expect(robotsNote(unread)).toContain('couldn’t be read')
  })

  it('says how many pages and bots were really checked', () => {
    const bots = [bot(), bot({ access: 'unknown' })]
    expect(scanNote(pillars({ pages_read: 10, bots }))).toBe(
      'We scanned 10 pages of your site and checked 1 AI bot to get this result.',
    )
    expect(scanNote(pillars({ pages_read: 1 }))).toContain('1 page of your site to get')
    expect([scanNote(pillars()), scanNote(pillars({ pages_read: 0, bots }))]).toEqual(['', ''])
  })

  it('says what the score is based on', () => {
    expect(scoreNote(pillars())).toBe('Every pillar measured')
    expect(scoreNote(pillars({ measured_points: 70 }))).toContain('70 of 100 points')
    expect(scoreNote(pillars({ status: 'none', value: null }))).toContain('next analysis')
    expect(scoreNote(pillars({ status: 'measuring', value: null }))).toContain('Measuring')
  })

  it('keeps other companies’ own sites apart and an unknown site with the open ones', () => {
    const page = (site: string): CitedPage => ({
      url: `https://${site}`,
      site,
      title: '',
      answers: 1,
      engines: [],
      prompts: [],
      names: [],
    })
    const pages = ['guide.example', 'shop.example', 'new.example'].map(page)
    const groups = gapGroups(
      pages,
      new Map([
        ['guide.example', 'blogs'],
        ['shop.example', 'brand'],
      ]),
    )
    expect(groups.open.map(p => p.site)).toEqual(['guide.example', 'new.example'])
    expect(groups.brands.map(p => p.site)).toEqual(['shop.example'])
    const summary = gapSummary({ total: 9, opened: 5, mentions: 1, unknown: 1, pages })
    expect(summary).toContain('the 5 most used of 9 pages: 1 mention you, 3 don’t')
  })

  it('filters by places with pages and names only the ones checked without any', () => {
    const page = { url: 'https://r.example', title: 'Lamps', text: '', own: false }
    const mentions = {
      pages: [{ ...page, site: 'reddit.com', place: 'Reddit' }],
      places: [
        { place: 'Wikipedia', count: 0 },
        { place: 'Reddit', count: 1 },
        { place: 'Quora', count: null },
      ],
    }
    expect(placeOptions(mentions).map(o => o.value)).toEqual(['All', 'Reddit'])
    expect(missingLine(mentions)).toBe('Not found on Wikipedia.')
  })
})
