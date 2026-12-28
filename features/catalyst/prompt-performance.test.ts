import { describe, expect, it } from 'vitest'

import {
  countMentions,
  mentionIndex,
  type TrackedBrand,
} from '@/features/catalyst/prompt-answer-brands'
import { answerChanges, ordinal, unchangedNote } from '@/features/catalyst/prompt-changes'
import { pageKey, promptGaps } from '@/features/catalyst/prompt-cited-gaps'
import {
  citationSplit,
  engineRows,
  firstOfAll,
  rivalRows,
  type PromptAnswers,
} from '@/features/catalyst/prompt-performance'
import type { Citation, PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import { buildTrend } from '@/features/catalyst/prompt-trend'

const YOU: TrackedBrand = { name: 'AcmePrintStore', domain: 'acme.example', isBrand: true }
const RIVAL: TrackedBrand = { name: 'Bounty', domain: 'bounty.example', isBrand: false }
const BRANDS = [YOU, RIVAL]
const ENGINES = [
  { engine: 'chatgpt', label: 'ChatGPT' },
  { engine: 'claude', label: 'Claude' },
]

function cite(domain: string, path = '/a'): Citation {
  return {
    url: `https://${domain}${path}`,
    domain,
    isBrand: false,
    isCompetitor: false,
    title: '',
    snippet: '',
    position: 0,
  }
}

type Made = [
  id: number,
  engine: string,
  day: number,
  text: string,
  extra?: Partial<PromptEngineResult>,
]

function make([id, engine, day, text, extra]: Made): PromptEngineResult {
  return {
    id,
    engine,
    engineLabel: engine === 'chatgpt' ? 'ChatGPT' : 'Claude',
    mentioned: false,
    sentiment: '',
    position: null,
    snippet: text,
    checkedAt: `2026-12-${day}T10:00:00`,
    confidence: null,
    citations: [],
    brandCited: false,
    ...extra,
  }
}

function answers(...made: Made[]): PromptAnswers {
  const results = made.map(make)
  const texts = new Map(results.map(r => [r.id, r.snippet]))
  return { brands: BRANDS, texts, points: buildTrend(results, texts, BRANDS) }
}

const DATA = answers(
  [1, 'chatgpt', 10, 'Bounty only.', { citations: [cite('bounty.example'), cite('blog.example')] }],
  [2, 'claude', 10, 'Nobody here.'],
  [3, 'chatgpt', 17, 'Bounty, then Acme Print Store.', { mentioned: true, position: 2 }],
  [
    4,
    'chatgpt',
    24,
    'Acme-Print Store, then Bounty.',
    { mentioned: true, position: 1, brandCited: true, citations: [cite('www.acme.example')] },
  ],
  [5, 'claude', 24, 'Still nobody.'],
)

describe('brand names in answers', () => {
  it('finds a name written with other spacing, once per mention', () => {
    const text = 'Try the Acme Print Store. AcmePrintStore ships fast. Acme prints.'
    expect(countMentions(text, YOU)).toBe(2)
    expect(mentionIndex(text, YOU)).toBe(8)
  })

  it('keeps short names strict', () => {
    expect(countMentions('a c int b', { name: 'Cint', domain: '', isBrand: false })).toBe(0)
  })
})

describe('prompt performance', () => {
  it('counts each engine over its own answers', () => {
    const [chatgpt, claude] = engineRows(ENGINES, DATA)
    expect(chatgpt).toMatchObject({ answers: 3, mentioned: 2, cited: 1, avgPosition: 1.5 })
    expect(chatgpt?.first).toEqual([{ brand: 1, answers: 2 }])
    expect(claude).toMatchObject({ answers: 2, mentioned: 0, avgPosition: null, first: [] })
    expect(claude?.days.map(d => Boolean(d.result))).toEqual([true, false, true])
  })

  it('compares you with each competitor so the counts add up to all answers', () => {
    const [row] = rivalRows(DATA)
    expect(row).toMatchObject({ name: 'Bounty', you: 1, rival: 2, neither: 2 })
    expect(row?.answers[0]?.key).toBe('2026-12-24')
    expect(firstOfAll(DATA)).toBe(1)
  })

  it('counts a mention the text match misses, after brands it can place', () => {
    const [row] = rivalRows(answers([1, 'chatgpt', 10, 'Bounty and APS.', { mentioned: true }]))
    expect(row).toMatchObject({ you: 0, rival: 1, neither: 0 })
  })

  it('splits citations by whose site they are', () => {
    expect(citationSplit(DATA)).toEqual({ yours: 1, competitors: 1, others: 1, total: 3 })
  })
})

describe('answer changes', () => {
  it('describes each change against the engine’s answer before it, newest first', () => {
    const rows = engineRows(ENGINES, DATA)
    const changes = answerChanges(rows)
    expect(changes.map(c => c.text)).toEqual([
      'moved you up from 2nd to 1st position and started citing your site',
      'started mentioning you, in 2nd position',
    ])
    expect(unchangedNote(rows, changes)).toBe('Claude has not changed.')
  })

  it('says "but" when one thing got better and another worse', () => {
    const rows = engineRows(
      ENGINES,
      answers(
        [1, 'chatgpt', 10, '', { mentioned: true, position: 3, brandCited: true }],
        [2, 'chatgpt', 11, '', { mentioned: true, position: 1 }],
      ),
    )
    expect(answerChanges(rows)[0]?.text).toBe(
      'moved you up from 3rd to 1st position, but stopped citing your site',
    )
  })

  it('writes ordinals', () => {
    expect([1, 2, 3, 4, 11, 12, 21].map(ordinal)).toEqual([
      '1st',
      '2nd',
      '3rd',
      '4th',
      '11th',
      '12th',
      '21st',
    ])
  })
})

describe('cited pages that leave you out', () => {
  it('keeps this prompt’s pages, matching addresses loosely', () => {
    const page = (url: string): Parameters<typeof promptGaps>[0][number] => ({
      url,
      site: 'blog.example',
      title: 'T',
      answers: 9,
      engines: [],
      prompts: [],
      names: [],
    })
    const pages = [
      page('https://www.blog.example/a/?utm_source=x#top'),
      page('https://other.example/'),
    ]
    const gaps = promptGaps(
      pages,
      DATA.points.flatMap(p => p.answers),
    )
    expect(gaps).toMatchObject([{ answers: 1, engines: ['ChatGPT'] }])
    expect(pageKey('not a url')).toBe('not a url')
  })
})
