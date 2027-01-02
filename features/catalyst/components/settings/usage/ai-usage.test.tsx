import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import type { AiUsage } from '@/lib/api/account-settings'

import { formatTokens, groupTotals, jobsIn, usageChart, usageDays } from './ai-usage'
import { AiUsageBody } from './AiUsageCard'

const job = (date: string, group: string, tokens: number): AiUsage['jobs'][number] => ({
  date,
  group,
  label: `${group} job ${tokens}`,
  times: 2,
  tokens_in: tokens - 100,
  tokens_out: 100,
})

const usage: AiUsage = {
  window_days: 3,
  start: '2026-12-31',
  end: '2027-01-02',
  counted_since: null,
  groups: [
    { key: 'agent', label: 'Agent' },
    { key: 'content', label: 'Content & fixes' },
  ],
  jobs: [
    job('2026-12-31', 'agent', 1000),
    job('2027-01-02', 'agent', 500),
    job('2027-01-02', 'content', 2500),
  ],
}

describe('AI usage in tokens', () => {
  it('totals each kind of work with its share', () => {
    expect(groupTotals(usage).map(g => [g.key, g.tokens, g.share])).toEqual([
      ['agent', 1500, 38],
      ['content', 2500, 63],
    ])
    expect(groupTotals({ ...usage, jobs: [] })[0]?.share).toBe(0)
  })

  it('draws a bar for every day, also the empty one, and narrows to one kind', () => {
    expect(usageChart(usage, null).bars.map(b => b.total)).toEqual([1000, 0, 3000])
    const agent = usageChart(usage, 'agent')
    expect(agent.bars.map(b => b.total)).toEqual([1000, 0, 500])
    expect(agent.series.map(s => s.key)).toEqual(['agent'])
  })

  it('lists the newest day first and its biggest job first', () => {
    const [newest, oldest] = usageDays(jobsIn(usage, null))
    expect([newest?.date, newest?.tokens, newest?.times]).toEqual(['2027-01-02', 3000, 4])
    expect(newest?.jobs[0]?.group).toBe('content')
    expect(oldest?.date).toBe('2026-12-31')
  })

  it('shortens big numbers', () => {
    expect([950, 1234, 1_234_567].map(formatTokens)).toEqual(['950', '1.2K', '1.2M'])
  })
})

describe('the card', () => {
  it('shows totals, days and jobs, and keeps tokens apart from credits', () => {
    const html = renderToStaticMarkup(<AiUsageBody usage={usage} />)
    expect(html).toContain('Content &amp; fixes')
    expect(html).toContain('content job 2500')
    expect(html).toContain('separate from your credits')
    expect(html).not.toContain('Counting began')
  })

  it('says when counting began, and when there is nothing yet', () => {
    const since = { ...usage, counted_since: '2027-01-01' }
    expect(renderToStaticMarkup(<AiUsageBody usage={since} />)).toContain('Counting began on')
    const empty = renderToStaticMarkup(<AiUsageBody usage={{ ...usage, jobs: [] }} />)
    expect(empty).toContain('No AI work in the last 3 days')
  })
})
