import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { PageTextsState } from '@/hooks/usePageTexts'

import {
  crawledTexts,
  fieldOrder,
  fitOf,
  leadField,
  pageStatuses,
  pageType,
  savedTexts,
  stateTag,
  textsCsv,
  textToUse,
} from './page-texts-model'
import { PageTextsTable } from './PageTextsTable'
import { TaskPagesTable } from './TaskPagesTable'

const access = vi.hoisted(() => ({ value: 'visible' }))
const state = vi.hoisted(() => ({ value: {} as Partial<PageTextsState> }))
vi.mock('@/features/catalyst/components/access/useAccess', () => ({
  useAccess: () => access.value,
}))
vi.mock('@/hooks/usePageTexts', () => ({
  usePageTexts: (input: { saved: object; crawled: object }) => ({
    texts: { ...input.crawled, ...input.saved },
    edit: () => {},
    write: () => {},
    isWriting: false,
    error: '',
    ...state.value,
  }),
}))

const A = 'https://a.co/services/ads'
const B = 'https://a.co/health'
const page = (now: object, problem: object, next: object): object => ({
  now,
  state: problem,
  new: next,
})
const evidence = {
  page_texts: {
    [A]: page(
      { title: 'Shared title', description: 'Fine already' },
      { title: 'shared', description: 'good', keywords: 'missing' },
      { title: 'Ad testing for new campaigns in every market | Acme', keywords: 'ads, tests' },
    ),
    [B]: page({ title: 'Shared title' }, { title: 'shared' }, { title: 'Brand health | Acme' }),
  },
}

const html = (raw: unknown): string =>
  renderToStaticMarkup(<PageTextsTable pages={[A, B]} recId={1} lead="title" evidence={raw} />)

beforeEach(() => {
  access.value = 'visible'
  state.value = {}
})

describe('which text an action is about', () => {
  it('follows the finding, and shows that text first', () => {
    expect(leadField('sa:title_duplicate')).toBe('title')
    expect(leadField('sa:h1_missing')).toBe('heading')
    expect(leadField('keyword_stuffing')).toBe('keywords')
    expect(leadField('sa:http4xx')).toBeNull()
    expect(fieldOrder('heading')).toEqual(['heading', 'title', 'description', 'keywords'])
  })
})

describe('the texts', () => {
  it('reads saved ones, and what the analysis saw before any are written', () => {
    expect(savedTexts(evidence)[A]?.new.keywords).toBe('ads, tests')
    expect(savedTexts({ pages: 3 })).toEqual({})
    const values = [{ url: A, value: 'Same' }, { url: B, value: 'Same' }, { url: 'c' }]
    const seen = crawledTexts({ field: 'title', values })
    expect([seen[A]?.state.title, seen.c?.state.title]).toEqual(['shared', 'missing'])
    expect(crawledTexts({ field: 'status', values })).toEqual({})
    expect(pageStatuses({ field: 'status', values: [{ url: A, value: '404' }] })).toEqual({
      [A]: '404',
    })
  })

  it('keeps a text that is good already and never calls the reported one good', () => {
    const saved = savedTexts(evidence)[A]
    expect(textToUse(saved, 'description')).toBe('Fine already')
    expect(textToUse(saved, 'heading')).toBeUndefined()
    expect(stateTag({ field: 'title', text: 'x'.repeat(65), state: 'long', isLead: true })).toBe(
      '65 chars · Too long',
    )
    expect(stateTag({ field: 'title', text: 'Fine', state: 'good', isLead: false })).toBe(
      '4 chars · Good as it is',
    )
    expect(stateTag({ field: 'title', text: 'Fine', state: 'good', isLead: true })).toBe('4 chars')
    expect(stateTag({ field: 'title', text: '', state: 'missing', isLead: true })).toBe('Missing')
    expect(stateTag({ field: 'keywords', text: undefined, state: 'unread', isLead: false })).toBe(
      '',
    )
  })

  it('says how the length compares', () => {
    expect(fitOf('title', 'x'.repeat(48)).label).toBe('48/60 chars · Optimal')
    expect(fitOf('title', 'x'.repeat(42)).label).toBe('42/60 chars · Short')
    expect(fitOf('title', 'x'.repeat(61)).fit).toBe('long')
    expect(fitOf('keywords', 'a, b, c, ').label).toBe('3/5 keywords · Optimal')
  })

  it('names the kind of page from its address', () => {
    expect(pageType('/')).toBe('Home page')
    expect(pageType('/services/ads?x=1')).toBe('Service page')
    expect(pageType('/blog')).toBe('Article')
    expect(pageType('/something')).toBe('Page')
  })

  it('exports every old and new text, and never a formula', () => {
    const [head, first] = textsCsv([A], {
      [A]: { now: { title: '=SUM(1)' }, state: {}, new: { title: 'Say "hi"' } },
    }).split('\r\n')
    expect(head).toContain('"Current title","New title","Current description"')
    expect(first).toContain(`"${A}","'=SUM(1)","Say ""hi"""`)
  })
})

describe('the table', () => {
  it('shows each page, what it has now and the text to use', () => {
    const out = html(evidence)
    expect(out).toContain('/services/ads')
    expect(out).toContain('Service page')
    expect(out).toContain('Shared title')
    expect(out).toContain('value="Brand health | Acme"')
    expect(out).toContain('51/60 chars · Optimal')
    expect(out).toContain('Title (2)')
    expect(out).toContain('Keywords (1)')
    expect(out).not.toContain('Write them')
  })

  it('says it is writing, then offers again only for pages left without one', () => {
    state.value = { isWriting: true }
    expect(html({})).toContain('Reading 2 pages')
    state.value = { error: 'Try later.' }
    const out = html({ page_texts: { [A]: evidence.page_texts[A] } })
    expect(out).toContain('1 page still without a new text.')
    expect(out).toContain('Write them')
    expect(out).toContain('Try later.')
  })

  it('sends an account without a plan to the plans', () => {
    access.value = 'locked'
    const out = html({})
    expect(out).toContain('Unlock ready texts')
    expect(out).not.toContain('Write them')
  })

  it('stays a plain list for other findings', () => {
    const plain = (statuses: Record<string, string>): string =>
      renderToStaticMarkup(<TaskPagesTable pages={[A]} problem="Broken" statuses={statuses} />)
    expect(plain({ [A]: '404' })).toContain('Answers with error 404')
    expect(plain({})).not.toContain('Recommended')
  })
})
