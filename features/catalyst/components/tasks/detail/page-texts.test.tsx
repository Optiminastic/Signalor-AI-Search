import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { PageTextsState } from '@/hooks/usePageTexts'

import { fitOf, pageTextsOf, textsCsv, WORDING } from './page-texts-model'
import { TaskPagesTable } from './TaskPagesTable'

const access = vi.hoisted(() => ({ value: 'visible' }))
const state = vi.hoisted(() => ({ value: {} as Partial<PageTextsState> }))
vi.mock('@/features/catalyst/components/access/useAccess', () => ({
  useAccess: () => access.value,
}))
vi.mock('@/hooks/usePageTexts', () => ({
  usePageTexts: () => ({
    proposed: {},
    edit: () => {},
    write: () => {},
    error: '',
    ...state.value,
  }),
}))

const A = 'https://a.co/ads'
const B = 'https://a.co/health'
const evidence = { pages: 2, field: 'title', values: [{ url: A, value: 'Shared' }, { url: B }] }

const html = (raw: unknown): string =>
  renderToStaticMarkup(
    <TaskPagesTable pages={[A, B]} problem="Same title" recId={1} texts={pageTextsOf(raw)} />,
  )

beforeEach(() => {
  access.value = 'visible'
  state.value = {}
})

describe('pageTextsOf', () => {
  it('reads the current texts and the ones written before', () => {
    const texts = pageTextsOf({ ...evidence, rewrites: { [A]: 'New' } })
    expect(texts).toEqual({
      field: 'title',
      current: { [A]: 'Shared', [B]: '' },
      rewrites: { [A]: 'New' },
    })
  })

  it('is null for other findings and for analyses made before texts were kept', () => {
    expect(pageTextsOf({ pages: 3 })).toBeNull()
    expect(pageTextsOf({ field: 'title', values: [] })).toBeNull()
    expect(pageTextsOf(undefined)).toBeNull()
  })
})

describe('texts', () => {
  it('judges the length by what search results show', () => {
    expect(fitOf('Ads', WORDING.title)).toBe('short')
    expect(fitOf('x'.repeat(60), WORDING.title)).toBe('good')
    expect(fitOf('x'.repeat(61), WORDING.title)).toBe('long')
  })

  it('exports old and new, and never a formula', () => {
    const csv = textsCsv([A, B], { [A]: '=SUM(1)' }, { [A]: 'Say "hi"' })
    expect(csv).toBe(`"Page URL","Current","New"\r\n"${A}","'=SUM(1)","Say ""hi"""\r\n"${B}","",""`)
  })
})

describe('the table', () => {
  it('shows what each page has now and offers to write new titles', () => {
    const page = html(evidence)
    expect(page).toContain('Shared')
    expect(page).toContain('This page has no title.')
    expect(page).toContain('Write new titles')
  })

  it('sends an account without a plan to the plans instead', () => {
    access.value = 'locked'
    const page = html(evidence)
    expect(page).toContain('Unlock new titles')
    expect(page).not.toContain('Write new titles')
  })

  it('shows the new titles to edit and stops offering once every page has one', () => {
    state.value = { proposed: { [A]: 'Ad testing for campaigns', [B]: 'Brand health tracking' } }
    const page = html(evidence)
    expect(page).toContain('24 characters, good length')
    expect(page).not.toContain('Write new titles')
  })

  it('names the error a broken page answers with, and stays plain without texts', () => {
    const broken = { field: 'status', values: [{ url: A, value: '404' }] }
    expect(html(broken)).toContain('Answers with error 404')
    expect(html({ pages: 2 })).not.toContain('Write new')
  })
})
