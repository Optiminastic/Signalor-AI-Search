import { describe, expect, it } from 'vitest'

import {
  auditRows,
  auditTotal,
  basedOnLine,
  botRows,
  gapTiles,
  kindRows,
  neutralLabel,
  promptGapRows,
  siteRows,
  typeRows,
  versusRows,
} from '@/features/catalyst/competitor-analysis'
import type {
  AuditSide,
  BrandStats,
  ComparedAnswer,
  CompetitorCompare,
  SourcePage,
} from '@/lib/api/competitor-analysis'

const stats = (over: Partial<BrandStats> = {}): BrandStats => ({
  naming: 1,
  visibility: 50,
  share_of_voice: 50,
  first: 1,
  position: 1,
  citations: 0,
  ...over,
})

let nextId = 1
const answer = (
  prompt: number,
  engine: string,
  places: [number | null, number | null],
): ComparedAnswer => ({
  id: nextId++,
  prompt,
  engine,
  checked_at: '2026-12-24T09:41:00Z',
  text: 'x',
  you: places[0],
  rival: places[1],
})

const compare = (over: Partial<CompetitorCompare> = {}): CompetitorCompare => ({
  based_on: { answers: 4, prompts: 3, engines: 2, last_checked: '2026-12-24T09:41:00Z' },
  you: { name: 'Acme', domain: 'acme.example', ...stats() },
  rival: { id: 7, name: 'Glowbug', domain: 'glowbug.example', ...stats() },
  brands: [],
  trend: [],
  prompts: [
    { id: 1, text: 'a' },
    { id: 2, text: 'b' },
    { id: 3, text: 'c' },
  ],
  answers: [
    answer(1, 'claude', [null, null]),
    answer(2, 'claude', [1, 2]),
    answer(3, 'claude', [null, 1]),
    answer(3, 'chatgpt', [2, 1]),
  ],
  pages: [],
  total_pages: 0,
  ...over,
})

describe('overview numbers', () => {
  it('says who is ahead, with a lower position being better', () => {
    const rows = versusRows(
      compare({
        you: {
          name: 'Acme',
          domain: '',
          ...stats({ share_of_voice: 31, position: 1.1, first: 2 }),
        },
        rival: {
          id: 7,
          name: 'G',
          domain: '',
          ...stats({ share_of_voice: 22, position: 1.6, first: 3 }),
        },
      }),
    )
    expect(rows.map(r => r.verdict)).toEqual([
      '9 pts ahead',
      '1 response behind',
      '0.5 places ahead',
      'Level',
    ])
    expect(rows.map(r => r.ahead)).toEqual([true, false, true, null])
  })

  it('never shows a missing number as zero', () => {
    const [, , position] = versusRows(
      compare({ you: { name: 'Acme', domain: '', ...stats({ position: null }) } }),
    )
    expect(position).toMatchObject({ you: '–', rival: '#1', verdict: 'You are not named' })
  })

  it('says what the numbers are based on', () => {
    expect(basedOnLine(compare().based_on)).toBe(
      'Based on 4 AI responses (3 prompts, 2 engines), last checked 24 Dec',
    )
    expect(basedOnLine({ answers: 0, prompts: 0, engines: 0, last_checked: null })).toBe(
      'No AI responses in this period',
    )
  })
})

describe('prompt gap', () => {
  it('puts every answer in exactly one tile', () => {
    const tiles = gapTiles(compare().answers, 'Glowbug')
    expect(tiles.map(t => t.answers.length)).toEqual([1, 1, 1, 0, 1])
  })

  it('lists the biggest competitor lead first and prompts naming neither last', () => {
    const rows = promptGapRows(compare())
    expect(rows.map(r => r.id)).toEqual([3, 2, 1])
    expect(rows[0]?.answers.map(a => a?.engine)).toEqual(['chatgpt', 'claude'])
    expect(rows[1]?.answers[0]).toBeUndefined()
  })
})

const page = (site: string, over: Partial<SourcePage> = {}): SourcePage => ({
  url: `https://${site}/${nextId++}`,
  site,
  type: 'forums',
  title: '',
  answers: 1,
  you: false,
  rival: true,
  your_quote: '',
  rival_quote: '',
  ...over,
})

describe('content and sources', () => {
  it('adds citations per kind of page', () => {
    const base = { url: '', answers: [], engines: [], prompts: [], your_page: null }
    const rows = kindRows([
      { ...base, kind: 'guide', citations: 2 },
      { ...base, kind: 'product', citations: 3 },
      { ...base, kind: 'guide', citations: 4 },
    ])
    expect(rows.map(r => [r.label, r.citations])).toEqual([
      ['Guides & blog', 6],
      ['Product pages', 3],
    ])
  })

  it('ranks sites by the competitor’s lead, and leaves unsorted sites out of the types', () => {
    const pages = [
      page('news.example', { type: 'news', you: true }),
      page('reddit.com'),
      page('reddit.com', { answers: 5 }),
      page('new.example', { type: null, you: true, rival: false }),
    ]
    expect(siteRows(pages).map(r => [r.site, r.you, r.rival])).toEqual([
      ['reddit.com', 0, 2],
      ['news.example', 1, 1],
      ['new.example', 1, 0],
    ])
    expect(siteRows(pages)[0]?.pages[0]?.answers).toBe(5)
    expect(typeRows(pages).map(r => r.type)).toEqual(['news', 'forums'])
  })
})

const side = (score: number | null, checks: AuditSide['pillars'][number]['checks']): AuditSide => ({
  value: score,
  pillars: [{ key: 'crawl', label: 'Crawlability', score, reason: '', checks }],
  pages: [],
  unread: '',
  bots: [
    { bot: 'GPTBot', engine: 'ChatGPT', access: 'ok', allowed: true },
    { bot: 'ClaudeBot', engine: 'Claude', access: 'unknown', allowed: true },
  ],
  robots_rules: '',
  measured_at: null,
})

describe('site audit', () => {
  it('picks the check that separates the sites most, and never guesses an unknown one', () => {
    const [row] = auditRows(
      side(60, [
        { label: 'Sitemap', value: 0, detail: '' },
        { label: 'robots.txt lets AI bots in', value: 90, detail: '13 of 14 bots' },
        { label: 'Google shows a knowledge panel for you', value: null, detail: '' },
      ]),
      side(85, [
        { label: 'Sitemap', value: 100, detail: '' },
        { label: 'robots.txt lets AI bots in', value: 100, detail: '14 of 14 bots' },
        { label: 'Google shows a knowledge panel for you', value: 100, detail: '' },
      ]),
    )
    expect(row?.main).toEqual({ label: 'Sitemap', you: 'No', rival: 'Yes', gap: 100 })
    expect(row?.checks[2]).toMatchObject({
      label: 'Google shows a knowledge panel',
      you: 'Not checked',
      gap: null,
    })
  })

  it('shows your site alone while the competitor’s is being checked', () => {
    expect(auditRows(side(60, []), null)[0]).toMatchObject({ you: 60, rival: null, main: null })
    expect(auditRows(null, null)).toEqual([])
  })

  it('lists shut-out bots first and keeps an untold visit unknown', () => {
    const shut = side(1, [])
    shut.bots = shut.bots.map(b => (b.bot === 'ClaudeBot' ? { ...b, allowed: false } : b))
    expect(botRows(shut, side(1, []))).toEqual([
      { bot: 'ClaudeBot', engine: 'Claude', you: false, rival: null },
      { bot: 'GPTBot', engine: 'ChatGPT', you: true, rival: true },
    ])
  })

  it('explains a gap with scores when both sites read the same, and skips level checks', () => {
    const level = { label: 'robots.txt', value: 100, detail: '14 of 14 bots' }
    const prompts = (value: number): typeof level => ({
      label: 'Pages answer your tracked prompts',
      value,
      detail: '10 prompts compared',
    })
    const [row] = auditRows(side(60, [level, prompts(55)]), side(70, [level, prompts(70)]))
    expect(row?.main).toMatchObject({ you: '55 of 100', rival: '70 of 100', gap: 15 })
    expect(auditRows(side(60, [level]), side(70, [level]))[0]?.main).toBeNull()
  })

  it('gives no total to a site that blocked our reader', () => {
    expect(auditTotal(side(44, []))).toBe('44')
    expect(auditTotal({ ...side(44, []), unread: 'blocked' })).toBe('–')
    expect(auditTotal(null)).toBe('–')
  })

  it('keeps the reason a competitor has no score', () => {
    const shut = side(null, [])
    shut.pillars = shut.pillars.map(p => ({ ...p, reason: 'The website blocked our visit.' }))
    expect(auditRows(side(60, []), shut)[0]).toMatchObject({
      rival: null,
      reason: 'The website blocked our visit.',
    })
  })

  it('never calls a bot allowed when robots.txt could not be read', () => {
    const hidden = side(1, [])
    hidden.bots = [
      { bot: 'Google-Extended', engine: 'Gemini', access: 'rule_only', allowed: null },
      { bot: 'GPTBot', engine: 'ChatGPT', access: 'unknown', allowed: null },
    ]
    expect(botRows(null, hidden).map(row => row.rival)).toEqual([null, null])
  })

  it('words the checks for either site', () => {
    expect(neutralLabel('Websites that mention your brand')).toBe('Websites that mention the brand')
    expect(neutralLabel('Sitemap')).toBe('Sitemap')
  })
})
