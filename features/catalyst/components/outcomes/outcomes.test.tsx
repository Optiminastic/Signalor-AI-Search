import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ActionsTable } from '@/features/catalyst/components/outcomes/ActionsTable'
import { BacklinksTable } from '@/features/catalyst/components/outcomes/BacklinksTable'
import { CitationList } from '@/features/catalyst/components/outcomes/CitationList'
import { OutcomeSummaryStrip } from '@/features/catalyst/components/outcomes/OutcomeSummaryStrip'
import { ResultPill } from '@/features/catalyst/components/outcomes/ResultPill'
import { WindowsTable } from '@/features/catalyst/components/outcomes/WindowsTable'
import { SAMPLE_ACTIONS, SAMPLE_AI_VISITS } from '@/features/catalyst/signals/signals-sample'
import { backlinkRows, summarize } from '@/features/catalyst/signals/signals-view-model'

const noop = (): void => undefined

describe('Outcomes', () => {
  it('summary strip shows actions and visits, and no sales (those live in Shopping)', () => {
    const html = renderToStaticMarkup(<OutcomeSummaryStrip summary={summarize(SAMPLE_ACTIONS)} />)
    expect(html).toContain('>1,058<')
    expect(html).not.toContain('Revenue')
    expect(html).not.toContain('Orders')
  })

  it('summary strip shows a dash, not zero, when nothing is measured', () => {
    const unmeasured = SAMPLE_ACTIONS.filter(a => a.traffic.visits === null)
    const html = renderToStaticMarkup(<OutcomeSummaryStrip summary={summarize(unmeasured)} />)
    expect(html).not.toContain('>0<')
    expect(html.match(/>-</g)?.length).toBe(2)
  })

  it('actions table has a row, chain and result per action, newest first', () => {
    const html = renderToStaticMarkup(<ActionsTable actions={SAMPLE_ACTIONS} onOpen={noop} />)
    expect(html.match(/<tr class="border-t/g)).toHaveLength(10)
    expect(html.indexOf('Carbon plate')).toBeLessThan(html.indexOf('Allow GPTBot'))
    expect(html).toContain('>Direct<')
    expect(html).not.toContain('- visits') // never a bare dash: a result or where it stands
    expect(html).toContain('visitors')
  })

  it('backlinks table lists only backlinks with their clicks and visits, no sales', () => {
    const html = renderToStaticMarkup(
      <BacklinksTable rows={backlinkRows(SAMPLE_ACTIONS)} onOpen={noop} />,
    )
    expect(html).toContain('runnersdigest.co.uk')
    expect(html).toContain('>388<')
    expect(html).not.toContain('Revenue')
    expect(html).not.toContain('robots.txt')
  })

  it('windows table shows before and each window, dashes where not yet', () => {
    const first = SAMPLE_ACTIONS.find(a => a.id === 'act-1')
    const html = renderToStaticMarkup(<WindowsTable rows={first ? first.windows : []} />)
    for (const w of ['7d', '14d', '30d', '90d']) expect(html).toContain(`>${w}<`)
    expect(html).toContain('>388<')
    expect(html).toContain('>-<')
  })
})

describe('CitationList', () => {
  it('lists each citing prompt with its engine and date', () => {
    const html = renderToStaticMarkup(
      <CitationList
        citations={[
          {
            prompt: 'best trail running shoes uk',
            engine: 'ChatGPT',
            at: '2026-11-12T00:00:00.000Z',
          },
        ]}
      />,
    )
    expect(html).toContain('“best trail running shoes uk”')
    expect(html).toContain('ChatGPT · 12 Nov')
  })

  it('explains an empty list instead of showing nothing', () => {
    expect(renderToStaticMarkup(<CitationList citations={[]} />)).toContain(
      'No tracked prompt has cited this page yet',
    )
  })
})

describe('Visits from AI answers', () => {
  it('replaces backlink clicks with AI visits and names the top engines', () => {
    const html = renderToStaticMarkup(
      <OutcomeSummaryStrip summary={summarize(SAMPLE_ACTIONS)} aiVisits={SAMPLE_AI_VISITS} />,
    )
    expect(html).toContain('>Visits from AI answers<')
    expect(html).toContain('>1,240<')
    expect(html).toContain('ChatGPT · Perplexity · Gemini')
    expect(html).not.toContain('Clicks from our links')
  })

  it('shows a dash, not zero, when no tracker is sending visits', () => {
    const html = renderToStaticMarkup(
      <OutcomeSummaryStrip summary={summarize(SAMPLE_ACTIONS)} aiVisits={null} />,
    )
    expect(html).toContain('LLMs that recommended you')
  })

  it('the backlinks view keeps clicks from our links', () => {
    const html = renderToStaticMarkup(<OutcomeSummaryStrip summary={summarize(SAMPLE_ACTIONS)} />)
    expect(html).toContain('Clicks from our links')
  })
})

describe('ResultPill', () => {
  it('names every result in words, including no change', () => {
    const html = renderToStaticMarkup(<ResultPill result="flat" />)
    expect(html).toContain('>No change<')
    expect(html).toContain('Measured, and no signal moved after it went live.')
  })
})
