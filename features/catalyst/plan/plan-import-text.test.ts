import { describe, expect, it } from 'vitest'

import {
  cleanTitle,
  defaultOwner,
  gridToDrafts,
  guessPillar,
  textToDrafts,
  textToRows,
} from '@/features/catalyst/plan/plan-import-text'

const CHATGPT_TABLE = `Here's a 30-60-90 day plan for your brand:

| Deliverable | Pillar | Owner |
|---|---|---|
| **Add FAQPage JSON-LD to product pages** | Schema | Client Dev |
| Publish 5 comparison articles | Content | Client Content |
| Get listed on G2 and Capterra | Off-Page | Agency |

Let me know if you want more detail!`

const CLAUDE_LIST = `## Days 1-30
1. Fix robots.txt so GPTBot and ClaudeBot can crawl
2. Add Organization schema with sameAs links

## Days 31-60
- Write 40-60 word direct answer blocks for the top 5 pages
- [ ] Seed answers in relevant Reddit threads`

describe('reading pasted AI answers', () => {
  it('reads a markdown table by its headings and ignores the chatter around it', () => {
    const { rows, skipped } = textToDrafts(CHATGPT_TABLE)
    expect(skipped).toEqual([])
    expect(rows.map(r => [r.title, r.pillar, r.owner])).toEqual([
      ['Add FAQPage JSON-LD to product pages', 'schema', 'client_dev'],
      ['Publish 5 comparison articles', 'content', 'client_content'],
      ['Get listed on G2 and Capterra', 'off_page', 'agency'],
    ])
    expect(rows.every(r => !r.pillarGuessed && !r.ownerGuessed)).toBe(true)
  })

  it('reads numbered and bulleted lists, skips headings, and guesses pillars', () => {
    const { rows } = textToDrafts(CLAUDE_LIST)
    expect(rows.map(r => [r.pillar, r.owner])).toEqual([
      ['technical', 'client_dev'],
      ['schema', 'client_dev'],
      ['content', 'client_content'],
      ['off_page', 'agency'],
    ])
    expect(rows[3]?.title).toBe('Seed answers in relevant Reddit threads')
    expect(rows.every(r => r.pillarGuessed)).toBe(true)
  })

  it('falls back to plain lines when there are no bullets or tables', () => {
    expect(textToRows('Fix canonical tags\n\nAdd llms.txt').map(r => r.cells[0])).toEqual([
      'Fix canonical tags',
      'Add llms.txt',
    ])
  })

  it('skips titles already in the plan and repeats, with their line', () => {
    const { rows, skipped } = textToDrafts(
      '- Fix robots.txt AI Bot Access\n- New thing\n- new thing',
      ['Fix robots.txt AI Bot Access'],
    )
    expect(rows.map(r => r.title)).toEqual(['New thing'])
    expect(skipped.map(s => s.line)).toEqual([1, 3])
  })
})

describe('reading spreadsheets', () => {
  it('finds the title column by heading even when it is not first', () => {
    const grid = [
      ['#', 'Task', 'Category', 'Who'],
      ['1', 'Speed up the homepage LCP', 'Tech', 'Client developer'],
      ['2', 'Pitch three podcasts', '', 'Us'],
    ]
    const { rows } = gridToDrafts(grid)
    expect(rows.map(r => [r.title, r.pillar, r.owner, r.pillarGuessed])).toEqual([
      ['Speed up the homepage LCP', 'technical', 'client_dev', false],
      ['Pitch three podcasts', 'off_page', 'agency', true],
    ])
  })

  it('reads a headerless sheet by position', () => {
    const { rows } = gridToDrafts([['Add breadcrumb schema', 'schema', 'agency']])
    expect(rows[0]).toMatchObject({ pillar: 'schema', owner: 'agency' })
  })
})

describe('helpers', () => {
  it('cleans markdown and shortens long lines at their first clause', () => {
    expect(cleanTitle('**Add llms.txt**.')).toBe('Add llms.txt')
    const long = `Rewrite the pricing page - ${'with a lot of extra explanation '.repeat(5)}`
    expect(cleanTitle(long)).toBe('Rewrite the pricing page')
  })

  it('guesses pillars and default owners', () => {
    expect(guessPillar('Submit XML sitemap')).toBe('technical')
    expect(guessPillar('Write a buyer guide')).toBe('content')
    expect(defaultOwner('off_page')).toBe('agency')
  })
})
